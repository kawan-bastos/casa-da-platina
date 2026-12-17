Var VersaoAnteriorParaNotas

!macro NSIS_HOOK_PREINSTALL
  ReadRegStr $VersaoAnteriorParaNotas SHCTX "${UNINSTKEY}" "DisplayVersion"
  ClearErrors
!macroend

!macro NSIS_HOOK_POSTINSTALL
  ${If} $VersaoAnteriorParaNotas == ""
    DeleteRegValue SHCTX "${UNINSTKEY}" "CasaDaPlatinaNotasDaVersao"
  ${Else}
    Push $0
    nsis_tauri_utils::SemverCompare "${VERSION}" $VersaoAnteriorParaNotas
    Pop $0
    ${If} $0 = 1
      WriteRegStr SHCTX "${UNINSTKEY}" "CasaDaPlatinaNotasDaVersao" "${VERSION}"
    ${ElseIf} $0 = -1
      DeleteRegValue SHCTX "${UNINSTKEY}" "CasaDaPlatinaNotasDaVersao"
    ${EndIf}
    Pop $0
  ${EndIf}
  ClearErrors
!macroend

!macro NSIS_HOOK_POSTUNINSTALL
  ${If} $UpdateMode <> 1
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Run" "${BUNDLEID}"
    DeleteRegValue HKCU "Software\Microsoft\Windows\CurrentVersion\Explorer\StartupApproved\Run" "${BUNDLEID}"
  ${EndIf}
!macroend
