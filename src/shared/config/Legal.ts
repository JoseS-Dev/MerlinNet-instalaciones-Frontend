/**
 * Contenido de los documentos legales de MerlinNet Instalaciones.
 *
 * Se mantiene separado de la vista para que el texto pueda revisarse,
 * corregirse o traducirse sin tocar el componente que lo renderiza.
 *
 * Nota: los campos entre corchetes (J-507058921, Calle Rivas Cruce con Calle Lazo Marti, Edif. Residencial Oasis
Piso PB, Apto. PB-B Sector Casco Central
San Juan de los Morros Estado Guaríco Zona Postal 2001
) deben ser
 * completados por Merlin Net C.A. antes de publicar. El contenido es una base
 * profesional y requiere revisión de un abogado venezolano.
 */

export type LegalTable = {
  caption: string
  headers: string[]
  rows: string[][]
}

export type LegalBlock =
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] }
  | { type: "table"; table: LegalTable }
  | { type: "callout"; text: string }

export type LegalSection = {
  id: string
  title: string
  blocks: LegalBlock[]
}

export type LegalDocument = {
  slug: string
  /** Ruta pública del documento en el router. */
  path: string
  title: string
  /** Etiqueta corta para el índice y los enlaces cruzados. */
  shortTitle: string
  summary: string
  /** Fecha de la última revisión, en texto legible. */
  updatedAt: string
  intro: string[]
  sections: LegalSection[]
}

const TERMS: LegalDocument = {
  slug: "terminos-y-condiciones",
  path: "/terminos",
  title: "Términos y condiciones",
  shortTitle: "Términos",
  summary:
    "Las condiciones de uso de la plataforma de instalaciones de MerlinNet: cómo se registran las obras, qué responsabilidades asume cada parte y cómo se protege la información del sistema.",
  updatedAt: "5 de diciembre de 2026",
  intro: [
    "Estos Términos y Condiciones regulan el acceso y uso del sitio web de Merlin Net C.A. y de la plataforma de gestión de instalaciones (en adelante, «la Plataforma»). Al utilizar la Plataforma aceptas las reglas descritas en este documento.",
    "Además de estos términos resultan aplicables las condiciones comerciales del servicio contratado, la Política de Privacidad y la normativa venezolana vigente.",
  ],
  sections: [
    {
      id: "informacion-del-prestador",
      title: "Información del prestador",
      blocks: [
        {
          type: "paragraph",
          text: "El sitio web y la Plataforma son operados por Merlin Net C.A., sociedad mercantil domiciliada en Villa de Cura, estado Aragua, República Bolivariana de Venezuela, con RIF J-507058921 y domicilio fiscal en Calle Rivas Cruce con Calle Lazo Marti, Edif. Residencial Oasis Piso PB, Apto. PB-B Sector Casco Central San Juan de los Morros Estado Guaríco Zona Postal 2001.",
        },
        {
          type: "paragraph",
          text: "Para cualquier asunto relacionado con estos términos puedes escribir a info@merlinnet.com.ve o llamar al +58 414 700 0199.",
        },
        {
          type: "paragraph",
          text: "En este documento, «MerlinNet», «nosotros» o «la empresa» designan a Merlin Net C.A.; «empresa contratante» designa a la persona jurídica que contrata el acceso a la Plataforma para su personal; y «usuario», «técnico», «supervisor» o «tú» designan a toda persona autorizada que accede o utiliza la Plataforma.",
        },
      ],
    },
    {
      id: "aceptacion",
      title: "Aceptación de los términos",
      blocks: [
        {
          type: "paragraph",
          text: "El acceso al sitio y el uso de la Plataforma implican la aceptación plena de estos Términos y Condiciones. Si no estás de acuerdo con alguna de sus disposiciones, debes abstenerte de utilizar el servicio.",
        },
        {
          type: "paragraph",
          text: "Para utilizar la Plataforma debes ser mayor de edad y tener capacidad legal para contratar, o contar con la autorización de tu representante legal o de la empresa contratante. El acceso está dirigido al personal autorizado para registrar y gestionar instalaciones.",
        },
        {
          type: "callout",
          text: "La aceptación de estos términos incluye la aceptación de la Política de Privacidad, que explica cómo tratamos los datos personales y la información de las instalaciones.",
        },
      ],
    },
    {
      id: "descripcion-del-servicio",
      title: "Descripción del servicio",
      blocks: [
        {
          type: "paragraph",
          text: "La Plataforma permite registrar instalaciones, asignar equipos de trabajo, adjuntar evidencias fotográficas y documentales, consultar el avance de cada obra y cerrar los trabajos con su registro correspondiente.",
        },
        {
          type: "paragraph",
          text: "La Plataforma es una herramienta de gestión y no sustituye los contratos celebrados entre la empresa contratante y sus clientes, ni los permisos, licencias o requisitos técnicos aplicables a cada instalación. En caso de discrepancia sobre alcance, plazos o condiciones comerciales, prevalece lo pactado en el contrato correspondiente.",
        },
        {
          type: "paragraph",
          text: "La información sobre estados, avances y tiempos corresponde a lo registrado por los usuarios. MerlinNet no garantiza la exactitud de los datos introducidos por la empresa contratante o su personal, aunque adopta medidas razonables para preservar su integridad y trazabilidad.",
        },
      ],
    },
    {
      id: "cuenta-y-credenciales",
      title: "Cuenta y credenciales de acceso",
      blocks: [
        {
          type: "list",
          items: [
            "Cada cuenta es personal e intransferible. Debes proporcionar información veraz, exacta y actualizada al registrarte.",
            "Eres responsable de mantener la confidencialidad de tu contraseña y de toda actividad realizada desde tu cuenta.",
            "Debes notificarnos de inmediato, a info@merlinnet.com.ve, cualquier uso no autorizado o sospecha de compromiso de tus credenciales.",
            "La empresa contratante es responsable de asignar, modificar y revocar los accesos de su personal conforme a sus roles y funciones.",
            "Podemos suspender cuentas con datos falsos, duplicadas, compartidas entre varias personas o utilizadas en contravención de estos términos.",
          ],
        },
        {
          type: "paragraph",
          text: "El suministro de datos falsos o el uso de la cuenta de otra persona puede generar la suspensión inmediata del acceso y las acciones legales que correspondan.",
        },
      ],
    },
    {
      id: "uso-permitido",
      title: "Uso permitido y conductas prohibidas",
      blocks: [
        {
          type: "paragraph",
          text: "Puedes utilizar la Plataforma para los fines previstos: registrar instalaciones, documentar evidencias, consultar el avance de las obras, coordinarte con tu equipo y cerrar los trabajos. Queda prohibido:",
        },
        {
          type: "list",
          items: [
            "Utilizar la Plataforma para fines ilícitos o contrarios al orden público.",
            "Suplantar la identidad de otra persona, cliente, técnico o supervisor.",
            "Intentar acceder a cuentas, obras, sistemas, servidores o datos a los que no estés autorizado.",
            "Introducir virus, código malicioso o cualquier elemento que pueda dañar o interferir con el funcionamiento del servicio.",
            "Extraer, copiar o recopilar datos de la Plataforma mediante procesos automatizados sin autorización escrita.",
            "Sobrecargar, interferir o eludir las medidas de seguridad y los límites técnicos del servicio.",
            "Publicar contenido difamatorio, discriminatorio, violento o que vulnere derechos de terceros.",
            "Registrar instalaciones que no se realizaron, o alterar fechas, responsables, evidencias o estados de una obra.",
            "Compartir credenciales o permitir el acceso a personas no autorizadas.",
          ],
        },
        {
          type: "paragraph",
          text: "El incumplimiento de estas reglas faculta a MerlinNet para suspender o cancelar el acceso, sin perjuicio de las acciones civiles, administrativas o penales que correspondan.",
        },
      ],
    },
    {
      id: "registros-y-contenido",
      title: "Registros y contenido del usuario",
      blocks: [
        {
          type: "list",
          items: [
            "La empresa contratante y sus usuarios conservan la titularidad de los registros, descripciones, fotografías, firmas, documentos y demás contenido que cargan en la Plataforma.",
            "Otorgas a MerlinNet una licencia no exclusiva, gratuita y limitada al tiempo necesario para alojar, reproducir, procesar y respaldar ese contenido con el único fin de operar la Plataforma, prestar soporte y cumplir obligaciones legales.",
            "Garantizas que cuentas con los derechos y autorizaciones necesarios para cargar el contenido, incluidas las imágenes de personas, inmuebles o documentos de terceros.",
            "La empresa contratante es responsable de la exactitud, legalidad y actualización de los registros y evidencias que introduce, así como de su custodia frente a sus propios clientes.",
            "No cargues contraseñas, datos bancarios ni documentos de identidad en campos abiertos, salvo que un canal oficial de MerlinNet te lo solicite expresamente.",
          ],
        },
        {
          type: "paragraph",
          text: "MerlinNet puede eliminar o suspender contenido que infrinja estos términos, vulnere derechos de terceros o haya sido incorporado sin autorización, sin que ello genere derecho a indemnización.",
        },
      ],
    },
    {
      id: "propiedad-intelectual",
      title: "Propiedad intelectual",
      blocks: [
        {
          type: "paragraph",
          text: "El nombre comercial, el logotipo, la identidad visual, los textos, las ilustraciones, el código fuente y las bases de datos de la Plataforma son propiedad de Merlin Net C.A. o de sus licenciantes, y están protegidos por la legislación venezolana e internacional sobre propiedad intelectual.",
        },
        {
          type: "paragraph",
          text: "Se te concede una licencia limitada, revocable y no exclusiva para consultar y usar la Plataforma conforme a estos términos. No se permite reproducir, distribuir, modificar, descompilar ni explotar comercialmente sus elementos sin autorización previa y escrita.",
        },
        {
          type: "paragraph",
          text: "Si envías sugerencias o comentarios sobre el servicio, autorizas su uso por parte de MerlinNet sin contraprestación.",
        },
      ],
    },
    {
      id: "disponibilidad",
      title: "Disponibilidad y soporte",
      blocks: [
        {
          type: "paragraph",
          text: "Procuramos que la Plataforma esté disponible de forma continua, pero puede interrumpirse por mantenimiento programado, actualizaciones, fallas de proveedores tecnológicos o causas de fuerza mayor.",
        },
        {
          type: "paragraph",
          text: "El registro de instalaciones puede realizarse desde dispositivos móviles; la sincronización depende de la conectividad del equipo. El usuario debe verificar que cada registro se haya guardado correctamente antes de cerrar la obra o abandonar una zona sin cobertura.",
        },
        {
          type: "paragraph",
          text: "El soporte se presta en el horario publicado en el sitio, que puede variar según la operación y los días feriados.",
        },
        {
          type: "paragraph",
          text: "Algunos servicios dependen de terceros, como proveedores de alojamiento, conectividad o servicios de correo. En esos casos informaremos el estado y el avance de la gestión, sin que ello implique asumir responsabilidad por el hecho de terceros.",
        },
      ],
    },
    {
      id: "limitacion-de-responsabilidad",
      title: "Limitación de responsabilidad",
      blocks: [
        {
          type: "paragraph",
          text: "La Plataforma se ofrece en el estado en que se encuentra. En la máxima medida permitida por la ley venezolana, MerlinNet no responde por daños indirectos, lucro cesante, pérdida de datos o perjuicios derivados del uso o de la imposibilidad de uso de la Plataforma.",
        },
        {
          type: "paragraph",
          text: "MerlinNet no garantiza que la Plataforma esté libre de errores o interrupciones, ni que la información registrada por los usuarios sea exacta o completa.",
        },
        {
          type: "paragraph",
          text: "La empresa contratante es responsable de verificar la integridad de los registros y evidencias antes de utilizarlos para fines comerciales, contractuales o legales, y de mantener los respaldos que considere necesarios.",
        },
        {
          type: "callout",
          text: "Ninguna disposición de estos términos limita los derechos que la legislación venezolana reconoce al consumidor y al usuario, ni la responsabilidad por dolo o culpa grave.",
        },
      ],
    },
    {
      id: "enlaces-de-terceros",
      title: "Enlaces y servicios de terceros",
      blocks: [
        {
          type: "paragraph",
          text: "La Plataforma puede incluir enlaces a sitios o servicios operados por terceros. MerlinNet no controla ni respalda esos contenidos y no asume responsabilidad por sus políticas, prácticas o disponibilidad.",
        },
        {
          type: "paragraph",
          text: "El uso de servicios de terceros se rige por sus propios términos y políticas de privacidad.",
        },
      ],
    },
    {
      id: "modificaciones",
      title: "Modificaciones de los términos",
      blocks: [
        {
          type: "paragraph",
          text: "Podemos actualizar estos términos para reflejar cambios legales, técnicos u operativos. La versión vigente estará siempre publicada en esta página con su fecha de actualización.",
        },
        {
          type: "paragraph",
          text: "Si los cambios son sustanciales, lo informaremos por los canales habituales de contacto o mediante un aviso en la Plataforma. El uso continuado del servicio después de la publicación implica la aceptación de la nueva versión.",
        },
      ],
    },
    {
      id: "terminacion",
      title: "Suspensión y terminación",
      blocks: [
        {
          type: "paragraph",
          text: "Puedes solicitar la cancelación de tu cuenta escribiendo a info@merlinnet.com.ve. La cancelación no extingue las obligaciones pendientes derivadas del contrato de servicio ni afecta los registros que deban conservarse por ley.",
        },
        {
          type: "paragraph",
          text: "MerlinNet puede suspender o terminar el acceso a la Plataforma por incumplimiento de estos términos, uso fraudulento, requerimiento de autoridad competente o cese del servicio.",
        },
        {
          type: "paragraph",
          text: "Tras la terminación conservaremos la información estrictamente necesaria para cumplir obligaciones legales, contables o de defensa, conforme a la Política de Privacidad y a los plazos de conservación aplicables.",
        },
      ],
    },
    {
      id: "legislacion-aplicable",
      title: "Legislación aplicable y resolución de conflictos",
      blocks: [
        {
          type: "paragraph",
          text: "Estos términos se rigen por las leyes de la República Bolivariana de Venezuela.",
        },
        {
          type: "paragraph",
          text: "Ante cualquier controversia, las partes procurarán resolverla de buena fe mediante comunicación directa. De no lograrlo, se someterán a los tribunales competentes de la Circunscripción Judicial del estado Aragua, salvo norma imperativa en contrario.",
        },
      ],
    },
    {
      id: "contacto",
      title: "Contacto",
      blocks: [
        {
          type: "paragraph",
          text: "Para consultas sobre estos términos, solicitudes relacionadas con tu cuenta o notificaciones legales, escríbenos a info@merlinnet.com.ve o llámanos al +58 414 700 0199.",
        },
        {
          type: "paragraph",
          text: "Dirección: Calle Rivas Cruce con Calle Lazo Marti, Edif. Residencial Oasis Piso PB, Apto. PB-B Sector Casco Central San Juan de los Morros Estado Guaríco Zona Postal 2001, Villa de Cura, estado Aragua, Venezuela.",
        },
      ],
    },
  ],
}

const PRIVACY: LegalDocument = {
  slug: "politicas-de-privacidad",
  path: "/politicas",
  title: "Políticas de privacidad",
  shortTitle: "Privacidad",
  summary:
    "Cómo MerlinNet trata los datos personales y la información registrada en la plataforma de instalaciones: qué se recopila, para qué se utiliza, cuánto tiempo se conserva y cómo puedes ejercer tus derechos.",
  updatedAt: "5 de diciembre de 2026",
  intro: [
    "En Merlin Net C.A. tratamos datos personales para operar la plataforma de gestión de instalaciones y dar soporte a los equipos que la utilizan. Esta política explica qué datos recopilamos, con qué finalidad, cuánto tiempo los conservamos y cómo puedes ejercer tus derechos.",
    "Aplica a nuestro sitio web, a la plataforma de instalaciones y a los canales de atención asociados.",
  ],
  sections: [
    {
      id: "responsable",
      title: "Responsable del tratamiento",
      blocks: [
        {
          type: "paragraph",
          text: "El responsable del tratamiento de tus datos personales es Merlin Net C.A., con RIF J-507058921 y domicilio fiscal en Calle Rivas Cruce con Calle Lazo Marti, Edif. Residencial Oasis Piso PB, Apto. PB-B Sector Casco Central San Juan de los Morros Estado Guaríco Zona Postal 2001, Villa de Cura, estado Aragua, Venezuela.",
        },
        {
          type: "paragraph",
          text: "Puedes contactar al responsable en info@merlinnet.com.ve o al +58 414 700 0199.",
        },
      ],
    },
    {
      id: "datos-que-recopilamos",
      title: "Datos que recopilamos",
      blocks: [
        {
          type: "paragraph",
          text: "Recopilamos únicamente los datos necesarios para operar la Plataforma y gestionar las instalaciones. La siguiente tabla resume las categorías principales.",
        },
        {
          type: "table",
          table: {
            caption:
              "Categorías de datos personales tratados por MerlinNet Instalaciones",
            headers: ["Categoría", "Datos", "Origen"],
            rows: [
              [
                "Identificación y contacto",
                "Nombre, apellido, cédula o RIF, correo electrónico y teléfono",
                "Usuario al registrarse",
              ],
              [
                "Cuenta y rol",
                "Correo de acceso, rol asignado (administrador, supervisor o técnico), contraseña cifrada y fecha de registro",
                "Usuario y empresa contratante",
              ],
              [
                "Instalaciones",
                "Código o nombre de la obra, cliente, dirección o zona, equipo asignado, fechas, estado y observaciones",
                "Usuario y empresa contratante",
              ],
              [
                "Evidencias",
                "Fotografías, firmas, documentos y comentarios asociados a la instalación",
                "Usuario en campo",
              ],
              [
                "Datos técnicos",
                "Dirección IP, tipo de dispositivo, navegador, registros de acceso o errores y ubicación aproximada del registro",
                "Generados automáticamente / Usuario",
              ],
              [
                "Preferencias",
                "Configuración de notificaciones e idioma de la interfaz",
                "Usuario",
              ],
            ],
          },
        },
        {
          type: "paragraph",
          text: "No recopilamos datos sensibles —salud, orientación política, creencias religiosas o datos biométricos— para las finalidades descritas. Cuando se cargan imágenes de personas o inmuebles como evidencia, la empresa contratante debe contar con las autorizaciones que correspondan.",
        },
      ],
    },
    {
      id: "finalidades",
      title: "Para qué usamos los datos",
      blocks: [
        {
          type: "list",
          items: [
            "Crear y administrar cuentas y verificar que los usuarios estén autorizados.",
            "Registrar, asignar, dar seguimiento y cerrar las instalaciones.",
            "Almacenar evidencias y mantener la trazabilidad de cada obra.",
            "Enviar notificaciones operativas relacionadas con las instalaciones y la cuenta.",
            "Prestar soporte y resolver incidencias de la Plataforma.",
            "Prevenir fraudes, usos indebidos y accesos no autorizados.",
            "Cumplir obligaciones legales, contables y tributarias.",
            "Elaborar estadísticas agregadas para mejorar la calidad del servicio, sin identificarte individualmente.",
          ],
        },
      ],
    },
    {
      id: "base-legal",
      title: "Base legal del tratamiento",
      blocks: [
        {
          type: "paragraph",
          text: "Tratamos tus datos con fundamento en: la ejecución del contrato de servicio y la gestión de las instalaciones; tu consentimiento, cuando corresponda; el cumplimiento de obligaciones legales; y el interés legítimo de MerlinNet en mantener la seguridad de sus sistemas y mejorar sus servicios.",
        },
        {
          type: "paragraph",
          text: "Cuando la empresa contratante carga datos de sus propios clientes o de terceros, declara contar con la base legal y las autorizaciones necesarias para compartirlos con MerlinNet y para que sean tratados conforme a esta política.",
        },
        {
          type: "paragraph",
          text: "Este tratamiento se enmarca en el derecho a la protección de los datos personales y al habeas data reconocido en la Constitución de la República Bolivariana de Venezuela (artículo 28) y en la normativa aplicable, incluida la Ley Especial contra los Delitos Informáticos.",
        },
      ],
    },
    {
      id: "cookies",
      title: "Cookies y tecnologías similares",
      blocks: [
        {
          type: "paragraph",
          text: "Utilizamos cookies estrictamente necesarias para mantener tu sesión activa y proteger la Plataforma. En concreto:",
        },
        {
          type: "list",
          items: [
            "Cookie de sesión: cookie de sesión con el token de acceso. Es obligatoria para operar la Plataforma.",
            "Cookie de Renovación: cookie de sesión que permite renovar el acceso sin pedir tus credenciales nuevamente.",
          ],
        },
        {
          type: "paragraph",
          text: "Ambas cookies son httpOnly, Secure y SameSite, lo que impide su lectura desde JavaScript y limita su envío a conexiones seguras. No utilizamos cookies publicitarias ni de seguimiento de terceros.",
        },
        {
          type: "paragraph",
          text: "Puedes eliminar o bloquear cookies desde la configuración de tu navegador, pero ten en cuenta que la Plataforma no funcionará correctamente sin las cookies de sesión.",
        },
      ],
    },
    {
      id: "conservacion",
      title: "Tiempo de conservación",
      blocks: [
        {
          type: "list",
          items: [
            "Datos de la cuenta: mientras la cuenta esté activa y durante el plazo necesario para atender obligaciones legales.",
            "Instalaciones y evidencias: hasta cinco (5) años después del cierre de la obra, para acreditar la trazabilidad, atender garantías o reclamos.",
            "Registros técnicos y de seguridad: hasta doce (12) meses.",
            "Datos contables y de facturación: por el plazo exigido por la legislación tributaria venezolana.",
          ],
        },
        {
          type: "paragraph",
          text: "Cuando el plazo expire, eliminamos o anonimizamos los datos de forma segura.",
        },
      ],
    },
    {
      id: "destinatarios",
      title: "Con quién compartimos los datos",
      blocks: [
        {
          type: "list",
          items: [
            "No vendemos ni alquilamos datos personales.",
            "Podemos compartir información con proveedores que nos ayudan a operar la Plataforma —alojamiento, correo transaccional y soporte técnico—, quienes actúan bajo nuestras instrucciones y con deberes de confidencialidad.",
            "También cuando lo exija una autoridad competente mediante orden legal, o cuando sea necesario para ejercer o defender derechos en un procedimiento.",
            "En caso de reorganización, fusión o venta de activos, los datos podrán transferirse al sucesor, manteniendo las mismas finalidades y garantías.",
          ],
        },
      ],
    },
    {
      id: "seguridad",
      title: "Medidas de seguridad",
      blocks: [
        {
          type: "paragraph",
          text: "Aplicamos medidas técnicas y organizativas razonables: cifrado en tránsito mediante HTTPS, almacenamiento de contraseñas con algoritmos de hash, cookies httpOnly, control de acceso basado en roles y registro de eventos de seguridad.",
        },
        {
          type: "paragraph",
          text: "El acceso a los datos está limitado al personal que lo necesita para cumplir sus funciones. Mantenemos registros de auditoría sobre accesos y cambios relevantes en las instalaciones.",
        },
        {
          type: "paragraph",
          text: "Ningún sistema es completamente infalible. Si ocurre un incidente que afecte de forma significativa tus datos, lo notificaremos por los canales de contacto disponibles y adoptaremos las medidas correctivas pertinentes.",
        },
      ],
    },
    {
      id: "derechos",
      title: "Derechos del usuario",
      blocks: [
        { type: "paragraph", text: "Puedes ejercer los siguientes derechos:" },
        {
          type: "list",
          items: [
            "Acceder a los datos personales que tratamos sobre ti.",
            "Rectificar datos inexactos o incompletos.",
            "Solicitar la eliminación de tus datos cuando ya no sean necesarios para la finalidad que motivó su recopilación.",
            "Oponerte al tratamiento o solicitar su limitación en los supuestos previstos por la ley.",
            "Retirar tu consentimiento en cualquier momento, sin afectar la licitud del tratamiento previo.",
            "Solicitar la portabilidad de los datos que nos proporcionaste en un formato estructurado.",
          ],
        },
        {
          type: "paragraph",
          text: "Para ejercerlos, escríbenos a info@merlinnet.com.ve indicando tu nombre, el derecho que deseas ejercer y los datos que lo justifican. Podemos solicitar información adicional para verificar tu identidad y responderemos en un plazo no mayor a treinta (30) días continuos.",
        },
        {
          type: "paragraph",
          text: "Si consideras que no hemos atendido tu solicitud correctamente, puedes acudir a las vías judiciales que reconoce el ordenamiento venezolano, incluida la acción de habeas data.",
        },
      ],
    },
    {
      id: "menores",
      title: "Menores de edad",
      blocks: [
        {
          type: "paragraph",
          text: "La Plataforma está dirigida a profesionales mayores de edad con capacidad para contratar y no recopila datos de menores de forma intencional. Si un menor aparece en una evidencia fotográfica, la empresa contratante debe contar con la autorización de su representante legal. Si detectamos datos de un menor sin autorización, procederemos a eliminarlos.",
        },
      ],
    },
    {
      id: "transferencias",
      title: "Transferencias internacionales",
      blocks: [
        {
          type: "paragraph",
          text: "Algunos proveedores tecnológicos pueden almacenar o procesar información fuera de Venezuela. En esos casos exigimos garantías contractuales de confidencialidad y seguridad, y limitamos el tratamiento a las finalidades descritas en esta política.",
        },
      ],
    },
    {
      id: "cambios",
      title: "Cambios en la política",
      blocks: [
        {
          type: "paragraph",
          text: "Podemos actualizar esta política por cambios legales, técnicos u operativos. Publicaremos la versión vigente con su fecha de actualización. Si los cambios afectan de forma sustancial el tratamiento de tus datos, lo informaremos por los canales habituales antes de su entrada en vigencia.",
        },
      ],
    },
    {
      id: "contacto-privacidad",
      title: "Contacto y reclamos",
      blocks: [
        {
          type: "paragraph",
          text: "Para consultas, solicitudes o reclamos sobre el tratamiento de tus datos personales, contáctanos en info@merlinnet.com.ve o al +58 414 700 0199.",
        },
        {
          type: "paragraph",
          text: "Dirección: Calle Rivas Cruce con Calle Lazo Marti, Edif. Residencial Oasis Piso PB, Apto. PB-B Sector Casco Central San Juan de los Morros Estado Guaríco Zona Postal 2001, Villa de Cura, estado Aragua, Venezuela.",
        },
      ],
    },
  ],
}

export const LEGAL_DOCUMENTS: LegalDocument[] = [TERMS, PRIVACY]

export const LEGAL_CONTACT_EMAIL = "info@merlinnet.com.ve"

export function findLegalDocument(slug: string): LegalDocument | undefined {
  return LEGAL_DOCUMENTS.find((document) => document.slug === slug)
}

export function findOtherLegalDocument(slug: string): LegalDocument | undefined {
  return LEGAL_DOCUMENTS.find((document) => document.slug !== slug)
}
