// Fuente única de los tipos de QR y de su contenido SEO. Sin imports en tiempo de ejecución ni
// `enum`: scripts/seo-audit.mjs carga este archivo directo con Node.

export const QR_TYPE_IDS = [
  'url',
  'wifi',
  'whatsapp',
  'texto',
  'email',
  'vcard',
  'ubicacion',
] as const;

export type QrTypeId = (typeof QR_TYPE_IDS)[number];

export type QrFaq = { q: string; a: string };

export type QrTypeRecord = {
  id: QrTypeId;
  slug: `qr-${QrTypeId}`;
  label: string;
  navLabel: string;
  h1: string;
  title: string;
  description: string;
  intro: string;
  steps: string[];
  faqs: QrFaq[];
};

export const QR_TYPES: QrTypeRecord[] = [
  {
    id: 'url',
    slug: 'qr-url',
    label: 'Enlace (URL)',
    navLabel: 'QR de URL',
    h1: 'Cómo crear un código QR de una URL',
    title: 'Generador de QR para URL gratis | QRápido',
    description:
      'Crea un código QR de una URL gratis y sin registro. Pega tu enlace, personaliza colores y logo, y descárgalo en PNG o SVG desde tu navegador.',
    intro:
      'Para crear un código QR de una URL, escribe la dirección web en el campo y el código aparece al instante. Es gratis, no caduca y todo se genera en tu navegador.',
    steps: [
      'Elige "Enlace (URL)" en "Tipo de código".',
      'Escribe o pega tu enlace en "Dirección web"; si no lleva https://, se agrega solo.',
      'Abre "Personalizar diseño" si quieres cambiar colores, esquinas o agregar tu logo.',
      'Pulsa "Descargar PNG" o "Descargar SVG" y prueba el código con la cámara de tu teléfono.',
    ],
    faqs: [
      {
        q: '¿El código QR de mi URL caduca?',
        a: 'No. Es un código estático: la dirección va dentro del propio código y no pasa por ningún servidor intermedio. Funciona mientras tu página siga en línea.',
      },
      {
        q: '¿Puedo editar el enlace después de imprimir el código?',
        a: 'No, porque un código estático no se puede reprogramar. Si cambias de dirección, genera un código nuevo; si necesitas cambiarla seguido, apunta a una página que tú controles y actualiza esa página.',
      },
      {
        q: '¿Qué enlaces acepta?',
        a: 'Solo enlaces http y https con un dominio válido, como ejemplo.com. Los esquemas como ftp o javascript se rechazan para que el código sea seguro de escanear.',
      },
    ],
  },
  {
    id: 'wifi',
    slug: 'qr-wifi',
    label: 'WiFi',
    navLabel: 'QR de WiFi',
    h1: 'Cómo crear un código QR de WiFi',
    title: 'Generar QR de WiFi gratis | QRápido',
    description:
      'Genera un código QR de WiFi gratis: tus invitados se conectan sin escribir la contraseña. Admite WPA, WEP y redes ocultas; descarga PNG o SVG.',
    intro:
      'Para crear un código QR de WiFi, escribe el nombre de tu red y su contraseña, y elige el tipo de seguridad. Es gratis y la contraseña nunca sale de tu navegador.',
    steps: [
      'Elige "WiFi" en "Tipo de código".',
      'Escribe el "Nombre de la red (SSID)" exactamente como aparece en tu router.',
      'En "Seguridad" elige WPA/WPA2/WPA3, WEP o "Sin contraseña", y escribe la "Contraseña" si aplica.',
      'Marca "Red oculta" si tu red no se anuncia y descarga el código en PNG o SVG.',
    ],
    faqs: [
      {
        q: '¿Funciona con redes ocultas?',
        a: 'Sí. Marca "Red oculta" y el código le indica al teléfono que la red no se anuncia, para que intente conectarse aunque no la vea en la lista.',
      },
      {
        q: '¿Puedo usarlo con una red WEP?',
        a: 'Sí, elige WEP en "Seguridad". WEP es un cifrado antiguo y poco seguro, así que si tu router lo permite conviene cambiar a WPA2 o WPA3.',
      },
      {
        q: '¿Qué pasa si mi contraseña tiene símbolos como ; o :?',
        a: 'El generador los escapa automáticamente para que el teléfono lea la contraseña completa. Escríbela tal cual, sin agregar barras ni comillas.',
      },
      {
        q: '¿Se guarda mi contraseña en algún lado?',
        a: 'No. El código se genera en tu navegador y nada se envía ni se guarda. Ten en cuenta que cualquiera que escanee el código impreso podrá conectarse.',
      },
    ],
  },
  {
    id: 'whatsapp',
    slug: 'qr-whatsapp',
    label: 'WhatsApp',
    navLabel: 'QR de WhatsApp',
    h1: 'Cómo crear un código QR de WhatsApp',
    title: 'Generar QR de WhatsApp gratis | QRápido',
    description:
      'Crea un código QR de WhatsApp gratis que abre un chat contigo, con un mensaje ya escrito si quieres. Sin registro; descárgalo en PNG o SVG.',
    intro:
      'Para crear un código QR de WhatsApp, escribe tu número con su clave de país y, si quieres, un mensaje inicial. Es gratis y el enlace wa.me se arma en tu navegador.',
    steps: [
      'Elige "WhatsApp" en "Tipo de código".',
      'Revisa la "Clave de país"; para México es 52 y ya viene escrita.',
      'Escribe tu "Número de WhatsApp"; puedes incluir espacios, guiones o paréntesis.',
      'Agrega un "Mensaje (opcional)" para que el chat se abra con ese texto y descarga el código.',
    ],
    faqs: [
      {
        q: '¿Cómo pongo un número de otro país?',
        a: 'Cambia la "Clave de país" o escribe el número completo con su clave, por ejemplo +34 612 345 678. Un número de 10 dígitos recibe la clave que esté en el campo.',
      },
      {
        q: '¿Para qué sirve el mensaje prellenado?',
        a: 'Quien escanea ve el chat abierto con ese texto listo para enviar, como "Hola, quiero información". Lo puede editar antes de mandarlo.',
      },
      {
        q: '¿Necesito una cuenta de WhatsApp Business?',
        a: 'No. El código abre un enlace wa.me que funciona con cualquier número que tenga WhatsApp, personal o de empresa.',
      },
    ],
  },
  {
    id: 'texto',
    slug: 'qr-texto',
    label: 'Texto',
    navLabel: 'QR de texto',
    h1: 'Cómo crear un código QR de texto',
    title: 'Generar QR de texto gratis | QRápido',
    description:
      'Convierte cualquier texto en un código QR gratis: instrucciones, notas o códigos de acceso que se leen sin internet. Descarga en PNG o SVG.',
    intro:
      'Para crear un código QR de texto, escribe o pega tu texto en el campo y el código se dibuja mientras escribes. Es gratis y el texto no sale de tu navegador.',
    steps: [
      'Elige "Texto" en "Tipo de código".',
      'Escribe o pega tu contenido en "Texto"; el contador te muestra cuántos caracteres llevas.',
      'Si pasas de 1000 caracteres, considera acortarlo para que el código sea fácil de leer.',
      'Descarga el código en PNG o SVG.',
    ],
    faqs: [
      {
        q: '¿Cuántos caracteres puedo poner?',
        a: 'Hasta 2000. A partir de 1000 verás un aviso, porque los textos largos generan códigos muy densos que algunas cámaras leen con dificultad.',
      },
      {
        q: '¿Se necesita internet para leer el texto?',
        a: 'No. El texto va completo dentro del código, así que el teléfono lo muestra aunque no tenga conexión.',
      },
      {
        q: '¿Acepta acentos y emojis?',
        a: 'Sí. El texto se guarda tal cual lo escribes, con acentos, eñes y emojis; cada emoji cuenta como un carácter.',
      },
    ],
  },
  {
    id: 'email',
    slug: 'qr-email',
    label: 'Correo',
    navLabel: 'QR de correo',
    h1: 'Cómo crear un código QR de correo electrónico',
    title: 'Generar QR de correo electrónico gratis | QRápido',
    description:
      'Crea un código QR que abre un correo con destinatario, asunto y mensaje listos. Gratis, sin registro y hecho en tu navegador; PNG o SVG.',
    intro:
      'Para crear un código QR de correo electrónico, escribe la dirección del destinatario y, si quieres, un asunto y un cuerpo. Es gratis y el enlace mailto se arma en tu navegador.',
    steps: [
      'Elige "Correo" en "Tipo de código".',
      'Escribe el "Correo del destinatario", por ejemplo nombre@dominio.mx.',
      'Agrega un "Asunto (opcional)" y un "Cuerpo del correo (opcional)" si quieres que lleguen escritos.',
      'Descarga el código en PNG o SVG.',
    ],
    faqs: [
      {
        q: '¿El asunto y el cuerpo son obligatorios?',
        a: 'No. Si los dejas vacíos, el código solo abre un correo nuevo para el destinatario; si los llenas, aparecen ya escritos.',
      },
      {
        q: '¿Quien escanea puede cambiar el asunto o el mensaje?',
        a: 'Sí. El código abre su aplicación de correo con todo prellenado, y ahí puede editar cualquier campo antes de enviarlo.',
      },
      {
        q: '¿Se envía el correo automáticamente?',
        a: 'No. El código solo prepara el mensaje; la persona decide si lo envía desde su propia cuenta.',
      },
    ],
  },
  {
    id: 'vcard',
    slug: 'qr-vcard',
    label: 'Contacto (vCard)',
    navLabel: 'QR de contacto (vCard)',
    h1: 'Cómo crear un código QR de contacto (vCard)',
    title: 'Generar QR de contacto vCard gratis | QRápido',
    description:
      'Genera un código QR de contacto vCard gratis: nombre, teléfono, correo, empresa y dirección se guardan en el teléfono de quien escanea.',
    intro:
      'Para crear un código QR de contacto, llena tu nombre y los datos que quieras compartir, y el código se arma en formato vCard. Es gratis y tus datos no salen de tu navegador.',
    steps: [
      'Elige "Contacto (vCard)" en "Tipo de código".',
      'Escribe tu "Nombre" y, si quieres, "Apellidos", "Empresa" y "Puesto".',
      'Agrega "Teléfono", "Correo" y "Sitio web" para que te puedan contactar.',
      'Completa "Calle y número", "Ciudad", "Estado", "Código postal" y "País" si quieres incluir tu dirección.',
      'Descarga el código y ponlo en tu tarjeta de presentación o en tu firma.',
    ],
    faqs: [
      {
        q: '¿Qué datos guarda el teléfono al escanear?',
        a: 'Los que llenes: nombre, apellidos, empresa, puesto, teléfono, correo, sitio web y dirección. Los campos vacíos no se incluyen en el código.',
      },
      {
        q: '¿Funciona en iPhone y Android?',
        a: 'Sí. El código usa vCard 3.0, un formato estándar que las cámaras de ambos sistemas ofrecen guardar como contacto nuevo.',
      },
      {
        q: '¿Por qué mi código se ve muy denso?',
        a: 'Cada dato agrega texto al código. Si se ve demasiado cargado, deja solo los campos más importantes o descárgalo a un tamaño mayor.',
      },
    ],
  },
  {
    id: 'ubicacion',
    slug: 'qr-ubicacion',
    label: 'Ubicación',
    navLabel: 'QR de ubicación',
    h1: 'Cómo crear un código QR de ubicación',
    title: 'Generar QR de ubicación de Google Maps gratis | QRápido',
    description:
      'Crea un código QR de ubicación gratis que abre un punto exacto en Google Maps o en formato geo:. Usa tu ubicación o pega un enlace de Maps.',
    intro:
      'Para crear un código QR de ubicación, escribe la latitud y la longitud, usa tu ubicación actual o pega un enlace completo de Google Maps. Es gratis y las coordenadas se procesan en tu navegador.',
    steps: [
      'Elige "Ubicación" en "Tipo de código".',
      'Pulsa "Usar mi ubicación" o pega un "Enlace de Google Maps" y pulsa "Leer coordenadas".',
      'Revisa la "Latitud" y la "Longitud", o escríbelas a mano con hasta 6 decimales.',
      'En "Formato" elige "Enlace de Google Maps" o "geo: (estándar)" y descarga el código.',
    ],
    faqs: [
      {
        q: '¿Por qué no funciona un enlace corto de Google Maps?',
        a: 'Los enlaces maps.app.goo.gl no traen las coordenadas; habría que abrirlos en internet, y QRápido no envía nada. Ábrelo en tu navegador y copia el enlace completo de la barra de direcciones.',
      },
      {
        q: '¿Qué diferencia hay entre Google Maps y geo:?',
        a: 'El enlace de Google Maps abre el mapa en cualquier teléfono con navegador. El formato geo: es un estándar que abre la aplicación de mapas predeterminada, aunque algunos lectores no lo reconocen.',
      },
      {
        q: '¿Se guarda mi ubicación?',
        a: 'No. Si usas "Usar mi ubicación", el navegador te pide permiso y las coordenadas solo se usan para dibujar el código en tu pantalla.',
      },
    ],
  },
];
