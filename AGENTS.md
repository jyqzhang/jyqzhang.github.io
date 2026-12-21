# Project workflow

For website edits in this project, check the changes, then commit and push them
and verify the live deployment at https://jyqzhang.github.io. Do this by default
unless the user explicitly asks for a preview only.

## Private collection draft

The books / films / music section in `playground/on-my-desk/` is local-only.
Do not publish its files or restore its public Playground entry unless the user
explicitly requests publication of this section. Keep this directory ignored.

## Portfolio Board Games synchronization

The user requires future game changes to also update the live Portfolio Board Games
page as part of the same task, unless explicitly requested local-only. Before
finishing a game update, read and follow
`/Users/julia.zhang/Documents/ChatGPT/boardgames/AGENTS.md`.
Use the actual latest file edited in this chat with that workspace's
`work/sync-game.py`; never copy an older historical build over newer work.
Verify, commit/push only the intended portfolio changes, wait for deployment, and
verify the changed live game. A local edit alone does not complete a game update.
The published collection includes only 七大奇迹：对决, Blokus, 卡卡颂, and 商业独角兽;
do not publish the 狼人杀法官助手 there.
