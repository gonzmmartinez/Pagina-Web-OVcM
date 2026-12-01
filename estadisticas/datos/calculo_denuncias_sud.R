# Limpiar todo
rm(list = ls())

# Funciones
`%ni%` <- Negate(`%in%`)

# Librerias
library(jsonlite)
library(dplyr)
library(stringr)
library(readr)
library(googlesheets4)
library(janitor)
library(lubridate)

######### LEER DATOS #########
dir <- dirname(rstudioapi::getActiveDocumentContext()$path)

planilla <- "https://docs.google.com/spreadsheets/d/1mUMxGbv3x1hoVxWbTfAquSDR25YWnSDTL8T5MFkllvU/edit?usp=sharing"

Raw1 <- read_sheet(ss = planilla, sheet = "Denuncias_SUD")
Raw2 <- read_sheet(ss = planilla, sheet = "SUD_db_completa")

######### DICCIONARIOS #########
Mes_orden <- data.frame(Mes_num = 1:12,
                        Mes = c("Enero", "Febrero", "Marzo", "Abril",
                                "Mayo", "Junio", "Julio", "Agosto",
                                "Septiembre", "Octubre", "Noviembre", "Diciembre"))

######### TRANSFORMAR DATOS #########
# Tipo de denuncias
Data1 <- Raw2 %>%
  filter(Tipo != "Penal") %>%
  mutate(Año = as.character(Año)) %>%
  group_by(Año, Tipo) %>%
  summarise(Cantidad = sum(Cantidad)) %>%
  arrange(Año) %>%
  ungroup %>%
  mutate(Tipo = case_when(Tipo == "Familiar" ~ "Violencia familiar",
                          Tipo == "Género" ~ "Violencia de género",
                          Tipo == "No penal" ~ "Violencia no penal"))

# Evolucion
Data2 <- Raw2 %>%
  filter(Tipo %in% c("Género", "Familiar", "No penal")) %>%
  left_join(Mes_orden, by = "Mes") %>%
  mutate(Año = as.character(Año)) %>%
  group_by(Año, Mes, Mes_num) %>%
  summarise(Cantidad = sum(Cantidad), .groups = "drop") %>%
  mutate(
    Trimestre = case_when(
      Mes_num >= 1 & Mes_num <= 3 ~ 1,
      Mes_num >= 4 & Mes_num <= 6 ~ 2,
      Mes_num >= 7 & Mes_num <= 9 ~ 3,
      Mes_num >= 10 & Mes_num <= 12 ~ 4
    ),
    Semestre = case_when(
      Mes_num >= 1 & Mes_num <= 6 ~ 1,
      Mes_num >= 7 & Mes_num <= 12 ~ 2
    ),
    year_mes = paste0(sprintf("%02d", Mes_num), "-", str_sub(Año, 3, 4)),
    year_trimestre = paste0(sprintf("%02d", Trimestre), "-", str_sub(Año, 3, 4)),
    year_semestre = paste0(sprintf("%02d", Semestre), "-", str_sub(Año, 3, 4))
  ) %>%
  arrange(Año, Mes_num)

# Por boca de denuncia
Data3 <- Raw2 %>%
  filter(Tipo %in% c("Género", "Familiar", "No penal")) %>%
  mutate(Año = as.character(Año)) %>%
  group_by(Año, Organismo) %>%
  summarise(Cantidad = sum(Cantidad)) %>%
  arrange(Año)

# Tasa de denuncia
Poblacion <- read_sheet(ss = planilla, sheet = "Poblacion") %>%
  mutate(Año = as.character(Año))
Data4 <- Raw2 %>%
  filter(Tipo %in% c("Género", "Familiar", "No penal")) %>%
  mutate(Año = as.character(Año)) %>%
  group_by(Año, Departamento) %>%
  summarise(Cantidad = sum(Cantidad)) %>%
  ungroup %>%
  left_join(Poblacion, by = c("Año", "Departamento")) %>%
  rename(Cantidad = "Cantidad.x", Poblacion = "Cantidad.y") %>%
  mutate(Tasa_denuncias = (100 * Cantidad)/Poblacion) %>%
  arrange(desc(Tasa_denuncias))

######### ACTUALIZACIÓN #########
actualizacion <- paste0("Última actualización de los datos de esta sección: ", format(Sys.Date(), "%d/%m/%Y"))
writeLines(actualizacion, paste0(dir, "/json/actualizacion_denuncias_sud.txt"))

######### ESCRIBIR DATOS #########
write_json(toJSON(Data1), path = paste0(dir, "/json/denuncias_sud_tipo.json"))
write_json(toJSON(Data2), path = paste0(dir, "/json/denuncias_sud_evolucion.json"))
write_json(toJSON(Data3), path = paste0(dir, "/json/denuncias_sud_boca.json"))
write_json(toJSON(Data4), path = paste0(dir, "/json/denuncias_sud_tasa_denuncias.json"))