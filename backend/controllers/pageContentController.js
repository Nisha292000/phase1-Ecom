const PageContent = require('../models/PageContent');
const cache = require('../utils/cache');
const { sendSuccess, sendError } = require('../utils/responseHelper');

// Default initial titles mapping if page does not exist yet
const DEFAULT_PAGE_META = {
  'terms-and-conditions': {
    title: 'Terms and Conditions',
    subtitle: 'Rules and regulations for using our store and placing orders',
    badgeText: 'Legal & Agreement',
  },
  'privacy-policy': {
    title: 'Privacy Policy',
    subtitle: 'How we collect, protect, and handle your data',
    badgeText: 'Data Protection',
  },
  'about-us': {
    title: 'About Us',
    subtitle: 'Our journey, mission, and commitment to quality',
    badgeText: 'Who We Are',
  },
};

// @desc    Get single page content by slug
// @route   GET /api/pages/:slug
// @access  Public
const getPageBySlug = async (req, res) => {
  try {
    const slug = req.params.slug.toLowerCase().trim();
    const cacheKey = `page_${slug}`;

    const cachedPage = cache.get(cacheKey);
    if (cachedPage) {
      return res.json(cachedPage);
    }

    let page = await PageContent.findOne({ slug });

    // If page doesn't exist yet, seed initial empty record in DB
    if (!page) {
      const meta = DEFAULT_PAGE_META[slug] || {
        title: slug
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' '),
        subtitle: '',
        badgeText: 'Information',
      };

      page = await PageContent.create({
        slug,
        title: meta.title,
        subtitle: meta.subtitle,
        badgeText: meta.badgeText,
        content: '', // Empty by default as requested!
        isActive: true,
      });
    }

    const responsePayload = {
      success: true,
      data: page,
    };

    cache.set(cacheKey, responsePayload, 600);
    return res.json(responsePayload);
  } catch (error) {
    return sendError(res, { message: error.message, statusCode: 500 });
  }
};

// @desc    Get all pages (Admin or public listing)
// @route   GET /api/pages
// @access  Public
const getAllPages = async (req, res) => {
  try {
    const pages = await PageContent.find().sort({ createdAt: 1 });
    return res.json({
      success: true,
      count: pages.length,
      data: pages,
    });
  } catch (error) {
    return sendError(res, { message: error.message, statusCode: 500 });
  }
};

// @desc    Update page content (Admin)
// @route   PUT /api/pages/:slug
// @access  Private/Admin
const updatePage = async (req, res) => {
  try {
    const slug = req.params.slug.toLowerCase().trim();
    const { title, subtitle, badgeText, content, metaDescription, isActive } = req.body;

    let page = await PageContent.findOne({ slug });

    if (!page) {
      page = new PageContent({ slug, title: title || slug, content: content || '' });
    }

    if (title !== undefined) page.title = title;
    if (subtitle !== undefined) page.subtitle = subtitle;
    if (badgeText !== undefined) page.badgeText = badgeText;
    if (content !== undefined) page.content = content;
    if (metaDescription !== undefined) page.metaDescription = metaDescription;
    if (isActive !== undefined) page.isActive = Boolean(isActive);

    await page.save();

    // Instantly invalidate page caches so edits reflect immediately on the UI!
    cache.del(`page_${slug}`);
    cache.clearPrefix('page_');
    cache.clearPrefix('pages_');

    return res.json({
      success: true,
      message: `${page.title} updated successfully`,
      data: page,
    });
  } catch (error) {
    return sendError(res, { message: error.message, statusCode: 500 });
  }
};

module.exports = {
  getPageBySlug,
  getAllPages,
  updatePage,
};
