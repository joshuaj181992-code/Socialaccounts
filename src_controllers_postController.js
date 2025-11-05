const { Post, SocialAccount } = require('../models');
const postToAllAccounts = require('../services/postToAllAccounts');

exports.createPost = async (req, res) => {
  const { content, scheduledAt } = req.body;
  const userId = req.user.id;

  try {
    // Save post in DB
    const post = await Post.create({ userId, content, scheduledAt, status: 'pending' });

    // If scheduled, add to queue (pseudo code)
    if (scheduledAt) {
      schedulerService.schedule(post);  
      return res.json({ status: 'scheduled', post });
    }

    // For instant post, send to service
    const accounts = await SocialAccount.findAll({ where: { userId } });
    const results = await postToAllAccounts(content, accounts);

    post.status = results.every(r => r.success) ? 'posted' : 'error';
    await post.save();

    res.json({ status: post.status, results });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};