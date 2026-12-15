# 星球乐透

[打开网站](https://xiaozhangzzza-afk.github.io/daletou-lab/)

基于历史频率及遗漏的大乐透加权抽样模拟。经验权重仅用于改变模拟分布，无法提高中奖概率。

- 自选号码可只锁定部分数字，剩下的位置由摇奖机补齐。点星标可单独收藏每一注。
- 往期猜号挑战随机抽取一个有足够历史样本的目标期。「补齐号码」沿用首页策略，计算时只取目标期之前的开奖。选择全部历史时，目标期至少有 100 期先前数据。
- 我的记录保留最近 200 注，按当时数据截止期的下一期分区核对。如果数据更新延迟，对照期可能已开奖。记录、收藏与挑战成绩只保存在当前浏览器。

第 07001 至 26138 期取自 [yanboishere 的历史档案](https://github.com/yanboishere/dlt-lottery-analysis)，许可见 NOTICE.txt。后续从 [500](https://datachart.500.com/dlt/history/history.shtml) 补充。每天北京时间 23:37 计划运行 node update.mjs，数据异常时保留旧版本。页面显示实际收录期号。

本地可用任意静态 HTTP 服务打开根目录。
