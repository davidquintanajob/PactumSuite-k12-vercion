' Crear objeto WScript.Shell
Set objShell = WScript.CreateObject("WScript.Shell")

' Obtener la ruta donde está ubicado este script .vbs
rutaScript = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)

' Cambiar al directorio del script y ejecutar npm run preview en segundo plano
objShell.CurrentDirectory = rutaScript
objShell.Run "npm run preview", 0, False

' Cerrar el script
WScript.Quit