// Nitro の raw プラグイン: `raw:` を付けた import は、ファイルの中身をそのまま読み込む。
// 拡張子の MIME 型が text/* でないもの（.graphql など）は、文字列ではなく Uint8Array になる。
declare module 'raw:*.graphql' {
  const content: Uint8Array
  export default content
}
