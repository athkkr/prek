/**
 * Mailchimp HTML Email Validator
 * Checks HTML email templates for Mailchimp compatibility
 */

import * as fs from 'node:fs';

const VALIDATION_RULES = {
  critical: [],
  warnings: [],
  info: [],
  passed: []
};

function validateHTML(filePath) {
  console.log('🔍 Validating Mailchimp HTML Email...\n');
  console.log(`File: ${filePath}\n`);

  const html = fs.readFileSync(filePath, 'utf8');

  // 1. Check DOCTYPE
  if (html.includes('<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN"')) {
    VALIDATION_RULES.passed.push('✓ XHTML 1.0 Transitional DOCTYPE (recommended for email)');
  } else if (html.includes('<!DOCTYPE html>')) {
    VALIDATION_RULES.warnings.push('⚠ HTML5 DOCTYPE detected - XHTML 1.0 Transitional is more compatible');
  } else {
    VALIDATION_RULES.critical.push('✗ Missing DOCTYPE declaration');
  }

  // 2. Check for inline CSS (required for email)
  const styleAttributeCount = (html.match(/style="/g) || []).length;
  if (styleAttributeCount > 0) {
    VALIDATION_RULES.passed.push(`✓ Inline styles found (${styleAttributeCount} instances)`);
  } else {
    VALIDATION_RULES.critical.push('✗ No inline styles detected - emails require inline CSS');
  }

  // 3. Check for <style> tag (should be in <head>)
  if (html.includes('<style')) {
    const styleInHead = html.indexOf('<style') > html.indexOf('<head') &&
                        html.indexOf('<style') < html.indexOf('</head>');
    if (styleInHead) {
      VALIDATION_RULES.passed.push('✓ <style> tag properly placed in <head>');
    } else {
      VALIDATION_RULES.warnings.push('⚠ <style> tag should be in <head> section');
    }
  }

  // 4. Check table-based layout
  const tableCount = (html.match(/<table/g) || []).length;
  if (tableCount >= 5) {
    VALIDATION_RULES.passed.push(`✓ Table-based layout detected (${tableCount} tables)`);
  } else {
    VALIDATION_RULES.warnings.push('⚠ Consider using more table-based layouts for better email compatibility');
  }

  // 5. Check for responsive meta viewport
  if (html.includes('name="viewport"')) {
    VALIDATION_RULES.passed.push('✓ Viewport meta tag present (mobile responsive)');
  } else {
    VALIDATION_RULES.warnings.push('⚠ Missing viewport meta tag for mobile responsiveness');
  }

  // 6. Check for media queries
  if (html.includes('@media')) {
    VALIDATION_RULES.passed.push('✓ Media queries present for responsive design');
  } else {
    VALIDATION_RULES.info.push('ℹ No media queries detected');
  }

  // 7. Check image attributes
  const imgTags = html.match(/<img[^>]+>/g) || [];
  let imagesWithAlt = 0;
  let imagesWithAbsoluteURL = 0;

  imgTags.forEach(img => {
    if (img.includes('alt=')) imagesWithAlt++;
    if (img.includes('src="http')) imagesWithAbsoluteURL++;
  });

  if (imgTags.length > 0) {
    if (imagesWithAlt === imgTags.length) {
      VALIDATION_RULES.passed.push(`✓ All images (${imgTags.length}) have alt attributes`);
    } else {
      VALIDATION_RULES.warnings.push(`⚠ ${imgTags.length - imagesWithAlt}/${imgTags.length} images missing alt attributes`);
    }

    if (imagesWithAbsoluteURL === imgTags.length) {
      VALIDATION_RULES.passed.push(`✓ All images use absolute URLs`);
    } else {
      VALIDATION_RULES.critical.push(`✗ ${imgTags.length - imagesWithAbsoluteURL}/${imgTags.length} images missing absolute URLs`);
    }
  }

  // 8. Check for link attributes
  const linkTags = html.match(/<a[^>]+>/g) || [];
  let linksWithTarget = 0;

  linkTags.forEach(link => {
    if (link.includes('target="_blank"')) linksWithTarget++;
  });

  if (linkTags.length > 0) {
    VALIDATION_RULES.info.push(`ℹ ${linksWithTarget}/${linkTags.length} links open in new tab`);
  }

  // 9. Check for table attributes (cellpadding, cellspacing, border)
  const tablesWithCellpadding = (html.match(/cellpadding="0"/g) || []).length;
  const tablesWithCellspacing = (html.match(/cellspacing="0"/g) || []).length;

  if (tablesWithCellpadding > 0 && tablesWithCellspacing > 0) {
    VALIDATION_RULES.passed.push('✓ Tables have cellpadding and cellspacing attributes');
  }

  // 10. Check for width constraints
  if (html.includes('max-width: 600px') || html.includes('width="600"')) {
    VALIDATION_RULES.passed.push('✓ 600px max-width constraint found (email standard)');
  } else {
    VALIDATION_RULES.warnings.push('⚠ Consider 600px max-width for email container');
  }

  // 11. Check for preheader text
  if (html.includes('display: none') && html.includes('max-height: 0')) {
    VALIDATION_RULES.passed.push('✓ Preheader text detected');
  } else {
    VALIDATION_RULES.info.push('ℹ Consider adding preheader text for email preview');
  }

  // 12. Check for Outlook-specific code
  if (html.includes('mso-') || html.includes('xmlns:v') || html.includes('xmlns:o')) {
    VALIDATION_RULES.passed.push('✓ Outlook-specific code present');
  } else {
    VALIDATION_RULES.warnings.push('⚠ Missing Outlook-specific code (mso- properties)');
  }

  // 13. Check for center tag
  if (html.includes('<center')) {
    VALIDATION_RULES.passed.push('✓ <center> tag used for email compatibility');
  }

  // 14. Check for role="presentation" on tables
  const tablesWithRole = (html.match(/role="presentation"/g) || []).length;
  if (tablesWithRole > 0) {
    VALIDATION_RULES.passed.push(`✓ ${tablesWithRole} tables have role="presentation" for accessibility`);
  } else {
    VALIDATION_RULES.info.push('ℹ Consider adding role="presentation" to layout tables');
  }

  // 15. Check for problematic HTML/CSS
  if (html.includes('position: absolute') || html.includes('position: fixed')) {
    VALIDATION_RULES.warnings.push('⚠ Absolute/fixed positioning detected - may not work in email clients');
  }

  if (html.includes('background-image:')) {
    VALIDATION_RULES.warnings.push('⚠ CSS background-image detected - use <img> tags instead for better compatibility');
  }

  if (html.includes('<form')) {
    VALIDATION_RULES.critical.push('✗ Forms are not supported in email - use links to web forms instead');
  }

  if (html.includes('<script')) {
    VALIDATION_RULES.critical.push('✗ JavaScript detected - not supported in email clients');
  }

  if (html.includes('<video') || html.includes('<audio')) {
    VALIDATION_RULES.warnings.push('⚠ HTML5 video/audio not widely supported - use linked images instead');
  }

  // 16. Check charset
  if (html.includes('charset=UTF-8') || html.includes('charset="UTF-8"')) {
    VALIDATION_RULES.passed.push('✓ UTF-8 charset declared');
  }

  // Print results
  console.log('═══════════════════════════════════════════════════════');
  console.log('                 VALIDATION RESULTS                    ');
  console.log('═══════════════════════════════════════════════════════\n');

  if (VALIDATION_RULES.critical.length > 0) {
    console.log('🔴 CRITICAL ISSUES (Must Fix):');
    console.log('─────────────────────────────────────────────────────');
    VALIDATION_RULES.critical.forEach(issue => console.log(`  ${issue}`));
    console.log('');
  }

  if (VALIDATION_RULES.warnings.length > 0) {
    console.log('🟡 WARNINGS (Should Fix):');
    console.log('─────────────────────────────────────────────────────');
    VALIDATION_RULES.warnings.forEach(warning => console.log(`  ${warning}`));
    console.log('');
  }

  if (VALIDATION_RULES.info.length > 0) {
    console.log('🔵 INFORMATIONAL (Optional):');
    console.log('─────────────────────────────────────────────────────');
    VALIDATION_RULES.info.forEach(info => console.log(`  ${info}`));
    console.log('');
  }

  if (VALIDATION_RULES.passed.length > 0) {
    console.log('🟢 PASSED CHECKS:');
    console.log('─────────────────────────────────────────────────────');
    VALIDATION_RULES.passed.forEach(pass => console.log(`  ${pass}`));
    console.log('');
  }

  // Summary
  console.log('═══════════════════════════════════════════════════════');
  console.log('                      SUMMARY                          ');
  console.log('═══════════════════════════════════════════════════════');
  console.log(`  Critical Issues: ${VALIDATION_RULES.critical.length}`);
  console.log(`  Warnings: ${VALIDATION_RULES.warnings.length}`);
  console.log(`  Info: ${VALIDATION_RULES.info.length}`);
  console.log(`  Passed: ${VALIDATION_RULES.passed.length}`);
  console.log('═══════════════════════════════════════════════════════\n');

  if (VALIDATION_RULES.critical.length === 0 && VALIDATION_RULES.warnings.length === 0) {
    console.log('✅ Your email is ready for Mailchimp!\n');
  } else if (VALIDATION_RULES.critical.length === 0) {
    console.log('⚠️  Your email is mostly ready, but consider fixing warnings.\n');
  } else {
    console.log('❌ Please fix critical issues before sending.\n');
  }
}

// Run validation
const filePath = process.argv[2] || '1128-test.html';
validateHTML(filePath);
