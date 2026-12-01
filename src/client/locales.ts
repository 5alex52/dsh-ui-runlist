/** `runlist` namespace dictionaries. */

/** Dictionary namespace owned by this plugin. */
export const NS = 'runlist'

/** Simplified Chinese dictionary (the key-set source of truth). */
export const zh = {
  'section.title': '进行中',
  'section.count': '{count}',
  'section.collapse': '收起进行中的会话',
  'section.expand': '展开进行中的会话',
  'row.open': '打开会话 {title}',
  'row.pending': '等待确认',
  'row.time': '已进行 {duration}',
  'row.untitled': '未命名会话',
  'list.more': '还有 {count} 个',
} as const

/** Key domain of the `runlist` namespace (zh is the source of truth). */
export type RunlistKey = keyof typeof zh

/** English dictionary, key-identical to the Chinese source of truth. */
export const en: Record<RunlistKey, string> = {
  'section.title': 'In progress',
  'section.count': '{count}',
  'section.collapse': 'Collapse in-progress sessions',
  'section.expand': 'Expand in-progress sessions',
  'row.open': 'Open session {title}',
  'row.pending': 'Waiting for you',
  'row.time': 'Running for {duration}',
  'row.untitled': 'Untitled session',
  'list.more': '{count} more',
}

/** Japanese dictionary, checked against the English keys. */
export const ja = {
  'section.title': '進行中',
  'section.count': '{count}',
  'section.collapse': '進行中のセッションを折りたたむ',
  'section.expand': '進行中のセッションを展開する',
  'row.open': 'セッション {title} を開く',
  'row.pending': '対応待ち',
  'row.time': '実行時間 {duration}',
  'row.untitled': '無題のセッション',
  'list.more': '他 {count} 件',
} satisfies Record<RunlistKey, string>

/** Spanish dictionary, checked against the English keys. */
export const es = {
  'section.title': 'En curso',
  'section.count': '{count}',
  'section.collapse': 'Contraer las sesiones en curso',
  'section.expand': 'Expandir las sesiones en curso',
  'row.open': 'Abrir la sesión {title}',
  'row.pending': 'Esperando tu respuesta',
  'row.time': 'En curso desde hace {duration}',
  'row.untitled': 'Sesión sin título',
  'list.more': '{count} más',
} satisfies Record<RunlistKey, string>

/** French dictionary, checked against the English keys. */
export const fr = {
  'section.title': 'En cours',
  'section.count': '{count}',
  'section.collapse': 'Réduire les sessions en cours',
  'section.expand': 'Développer les sessions en cours',
  'row.open': 'Ouvrir la session {title}',
  'row.pending': 'En attente de votre réponse',
  'row.time': 'En cours depuis {duration}',
  'row.untitled': 'Session sans titre',
  'list.more': '{count} de plus',
} satisfies Record<RunlistKey, string>

/** German dictionary, checked against the English keys. */
export const de = {
  'section.title': 'Läuft',
  'section.count': '{count}',
  'section.collapse': 'Laufende Sitzungen einklappen',
  'section.expand': 'Laufende Sitzungen ausklappen',
  'row.open': 'Sitzung {title} öffnen',
  'row.pending': 'Wartet auf deine Antwort',
  'row.time': 'Läuft seit {duration}',
  'row.untitled': 'Unbenannte Sitzung',
  'list.more': 'Noch {count}',
} satisfies Record<RunlistKey, string>

/** Russian dictionary, checked against the English keys. */
export const ru = {
  'section.title': 'В работе',
  'section.count': '{count}',
  'section.collapse': 'Свернуть сессии в работе',
  'section.expand': 'Развернуть сессии в работе',
  'row.open': 'Открыть сессию {title}',
  'row.pending': 'Ждёт ответа',
  'row.time': 'Идёт {duration}',
  'row.untitled': 'Сессия без названия',
  'list.more': 'Ещё {count}',
} satisfies Record<RunlistKey, string>

/** Portuguese dictionary, checked against the English keys. */
export const pt = {
  'section.title': 'Em andamento',
  'section.count': '{count}',
  'section.collapse': 'Recolher as sessões em andamento',
  'section.expand': 'Expandir as sessões em andamento',
  'row.open': 'Abrir a sessão {title}',
  'row.pending': 'Aguardando sua resposta',
  'row.time': 'Em andamento há {duration}',
  'row.untitled': 'Sessão sem título',
  'list.more': 'Mais {count}',
} satisfies Record<RunlistKey, string>
