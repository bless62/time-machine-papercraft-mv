# time machine · 纸艺 MV

为 MJ Apanay《time machine》(feat. aren park) 制作的立体纸艺（pop-up papercraft）MV，用 three.js 在浏览器里逐帧渲染。

- `film.json`：整片时间线，按段（instance）切分；`sets/`：各段的场景；`mv/`：公共的人物、线稿展开、镜头等。
- `tools/render.py`：一个渲染进程（自带一个 Chrome），按帧渲染并编码成片段；`tools/render_all.py`：本机多进程分片渲染。
- `tools/cloud.py` + `.github/workflows/render.yml`：在 GitHub 云服务器上分片渲染，输出放进草稿 Release，本机下载后无损拼接并混入音轨。

歌曲音频和歌词不在仓库里，只保存在本机。

## 第三方代码

`harness.js`、`lib/`、`examples/` 来自 papercraft 技能（https://github.com/xikhar/papercraft），MIT 许可。
