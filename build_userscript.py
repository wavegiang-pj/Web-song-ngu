# Tạo songngu.user.js từ userscript.src.js + data.js. Chạy lại sau khi sửa data.js.
src = open('userscript.src.js', encoding='utf-8').read()
data = open('data.js', encoding='utf-8').read()
open('songngu.user.js', 'w', encoding='utf-8').write(src.replace('/*__DATA__*/', data))
