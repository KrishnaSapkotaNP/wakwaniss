import { useState, useRef } from "react";

const NepaliTranslator = () => {
  const [isNepali, setIsNepali] = useState(false);
  const [loading, setLoading] = useState(false);
  const originalTexts = useRef(new Map());

  const getTextNodes = (root) => {
    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode: (node) => {
          
          if (
            !node.nodeValue.trim() ||
            ["SCRIPT", "STYLE", "NOSCRIPT"].includes(node.parentElement?.tagName) ||
            node.parentElement?.closest("[data-no-translate]")
          ) {
            return NodeFilter.FILTER_REJECT;
          }
          return NodeFilter.FILTER_ACCEPT;
        },
      }
    );

    const nodes = [];
    let currentNode;
    while ((currentNode = walker.nextNode())) {
      nodes.push(currentNode);
    }
    return nodes;
  };

  const translateText = async (text) => {
    try {
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=ne&dt=t&q=${encodeURIComponent(
        text
      )}`;
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`Translation request failed with status ${res.status}`);
      }
      const data = await res.json();
      return data[0].map((item) => item[0]).join("");
    } catch (err) {
      console.error("Translation failed:", err);
      return text;
    }
  };

  const handleToggle = async () => {

    if (isNepali) {
      originalTexts.current.forEach((englishText, node) => {
        if (node.parentElement) {
          node.nodeValue = englishText;
        }
      });
      setIsNepali(false);
      return;
    }

    setLoading(true);
    const textNodes = getTextNodes(document.body);

    await Promise.all(
      textNodes.map(async (node) => {
        const originalText = node.nodeValue;
        const text = originalText.trim();
        const leadingWhitespace = originalText.match(/^\s*/)[0];
        const trailingWhitespace = originalText.match(/\s*$/)[0];
        if (!originalTexts.current.has(node)) {
          originalTexts.current.set(node, originalText);
        }
        const translated = await translateText(text);
        node.nodeValue = `${leadingWhitespace}${translated}${trailingWhitespace}`;
      })
    );

    setLoading(false);
    setIsNepali(true);
  };

  return (
    <button
      data-no-translate="true"
      onClick={handleToggle}
      disabled={loading}
      style={{
        padding: "2px 4px",
        borderRadius: "6px",
        cursor: loading ? "wait" : "pointer",
        fontWeight: "600",
      }}
    >
      {loading
        ? "परिवर्तन हुँदैछ..."
        : isNepali
        ? "English"
        : "नेपालीमा पढ्नुहोस्"}
    </button>
  );
};

export default NepaliTranslator;
