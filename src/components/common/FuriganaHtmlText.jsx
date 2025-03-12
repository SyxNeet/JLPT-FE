import React from 'react';
import parse from 'html-react-parser';

/**
 * FuriganaHtmlText - Renders HTML content with furigana based on a mapping
 * 
 * @param {object} props
 * @param {string} props.content - HTML content to render
 * @param {object} props.furiganaMap - Object mapping text to furigana readings
 * @param {object} props.textStyle - Style for the base text
 * @param {object} props.furiganaStyle - Style for the furigana text
 * @param {boolean} props.showFurigana - Whether to display furigana
 */
const FuriganaHtmlText = ({ 
  content, 
  furiganaMap = {}, 
  textStyle = {}, 
  furiganaStyle = {},
  showFurigana = false
}) => {
  if (!content) return null;

  // If furigana should be hidden or no mappings exist, just render the content
  if (!showFurigana || Object.keys(furiganaMap).length === 0) {
    return <div dangerouslySetInnerHTML={{ __html: content }} />;
  }

  // Process text nodes to add furigana
  const processFurigana = (textContent) => {
    // Replace each key from furiganaMap with a span that has furigana
    let result = textContent;
    Object.entries(furiganaMap).forEach(([text, reading]) => {
      const replacement = `<span data-furigana="${reading}">${text}</span>`;
      // Use a regex that matches the whole word to avoid partial replacements
      const regex = new RegExp(text, 'g');
      result = result.replace(regex, replacement);
    });

    return result;
  };

  // Process the entire HTML content
  const processedHtml = processFurigana(content);

  // HTML parsing options
  const options = {
    replace: (domNode) => {
      // Handle nodes with furigana data attribute
      if (
        domNode.attribs && 
        domNode.attribs['data-furigana'] && 
        domNode.children && 
        domNode.children.length > 0 &&
        showFurigana // Only process furigana if it should be shown
      ) {
        const furigana = domNode.attribs['data-furigana'];
        const text = domNode.children[0].data || '';

        return (
          <span style={{ position: "relative", display: "inline-block", marginRight: "8px", ...textStyle }}>
            <span
              style={{
                position: "absolute",
                top: "-1.2em",
                left: 0,
                color: "green",
                right: 0,
                textAlign: "center",
                fontSize: "0.7em",
                lineHeight: "1",
                whiteSpace: "nowrap", // Keep furigana in one row
                ...furiganaStyle
              }}
            >
              {furigana}
            </span>
            {text}
          </span>
        );
      }
      // Leave other nodes unchanged
      return undefined;
    }
  };

  return (
    <div className="furigana-html-text">
      {parse(processedHtml, options)}
    </div>
  );
};

export default FuriganaHtmlText;
