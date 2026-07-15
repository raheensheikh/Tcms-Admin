import React, { useState, useEffect, useRef } from "react";
import {
  CCol,
  CRow,
  CNav,
  CNavItem,
  CNavLink,
  CTabContent,
  CTabPane,
  CButton,
  CModal,
  CModalBody,
  CModalHeader,
  CModalFooter,
  CModalTitle,
  CSpinner,
  CFormTextarea,
  CFormInput,
  CFormLabel,
  CAccordion,
  CAccordionItem,
  CAccordionHeader,
  CAccordionBody,
  CBadge,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import { cilPencil, cilPlus, cilTrash } from "@coreui/icons";

import { apiHelper } from "../../services";
import { toast } from "react-toastify";

const FAQ_FORMATTING_ACTIONS = [
  { key: "heading", label: "H4" },
  { key: "bold", label: "Bold" },
  { key: "italic", label: "Italic" },
  { key: "bullet", label: "Bullets" },
  { key: "numbered", label: "Numbered" },
];

const FAQ_RICH_TEXT_STYLES = `
  .faq-rich-text,
  .faq-rich-editor {
    line-height: 1.6;
  }

  .faq-rich-text strong,
  .faq-rich-text b,
  .faq-rich-editor strong,
  .faq-rich-editor b {
    font-weight: 800;
    color: #163f88;
  }

  .faq-rich-text em,
  .faq-rich-text i,
  .faq-rich-editor em,
  .faq-rich-editor i {
    font-style: italic;
  }

  .faq-rich-text h4,
  .faq-rich-editor h4 {
    font-size: 1.1rem;
    font-weight: 700;
    margin-bottom: 0.75rem;
  }

  .faq-rich-text ul,
  .faq-rich-text ol,
  .faq-rich-editor ul,
  .faq-rich-editor ol {
    padding-left: 1.5rem;
  }
`;

const escapeHtml = (text = "") => {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
};

const hasHtmlTags = (content = "") => {
  return /<\/?[a-z][\s\S]*>/i.test(content);
};

const normalizeLegacyMarkdown = (text = "") => {
  let normalizedText = text;

  normalizedText = normalizedText.replace(
    /\*{3,}([^*]+?)\*{1,}/g,
    (_, value) => `*${value.trim()}*`,
  );
  normalizedText = normalizedText.replace(
    /#{2,}\s*([^#\n]+?)\s*#{0,}/g,
    (_, value) => `## ${value.trim()}`,
  );

  return normalizedText;
};

const formatInlineFaqTextToHtml = (text) => {
  if (!text) return "";

  const normalizedText = normalizeLegacyMarkdown(text);
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let html = "";
  let match;

  while ((match = pattern.exec(normalizedText)) !== null) {
    if (match.index > lastIndex) {
      html += escapeHtml(normalizedText.slice(lastIndex, match.index));
    }

    const token = match[0];
    const tag = token.startsWith("**") ? "strong" : "em";
    const formattedText = token.startsWith("**")
      ? token.slice(2, -2)
      : token.slice(1, -1);

    html += `<${tag}>${escapeHtml(formattedText)}</${tag}>`;
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < normalizedText.length) {
    html += escapeHtml(normalizedText.slice(lastIndex));
  }

  return html;
};

const buildFaqBlocks = (content) => {
  const lines = normalizeLegacyMarkdown(content).replace(/\r/g, "").split("\n");
  const blocks = [];
  let currentList = null;

  const flushList = () => {
    if (currentList) {
      blocks.push(currentList);
      currentList = null;
    }
  };

  lines.forEach((line) => {
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      flushList();
      return;
    }

    const headingMatch = trimmedLine.match(/^(#{1,4})\s+(.*)$/);
    if (headingMatch) {
      flushList();
      blocks.push({
        type: `h${Math.min(headingMatch[1].length, 4)}`,
        content: headingMatch[2],
      });
      return;
    }

    const orderedMatch = trimmedLine.match(/^(\d+)\.\s+(.*)$/);
    if (orderedMatch) {
      if (!currentList || currentList.type !== "ol") {
        flushList();
        currentList = { type: "ol", items: [] };
      }

      currentList.items.push(orderedMatch[2]);
      return;
    }

    const bulletMatch = trimmedLine.match(/^[-*]\s+(.*)$/);
    if (bulletMatch) {
      if (!currentList || currentList.type !== "ul") {
        flushList();
        currentList = { type: "ul", items: [] };
      }

      currentList.items.push(bulletMatch[1]);
      return;
    }

    flushList();
    blocks.push({ type: "p", content: trimmedLine });
  });

  flushList();
  return blocks;
};

const convertFaqTextToHtml = (content) => {
  if (!content?.trim()) {
    return "";
  }

  const blocks = buildFaqBlocks(content);

  return blocks
    .map((block) => {
      if (block.type === "ul") {
        return `<ul>${block.items
          .map((item) => `<li>${formatInlineFaqTextToHtml(item)}</li>`)
          .join("")}</ul>`;
      }

      if (block.type === "ol") {
        return `<ol>${block.items
          .map((item) => `<li>${formatInlineFaqTextToHtml(item)}</li>`)
          .join("")}</ol>`;
      }

      return `<${block.type}>${formatInlineFaqTextToHtml(
        block.content,
      )}</${block.type}>`;
    })
    .join("");
};

const sanitizeFaqHtml = (content = "") => {
  if (!content?.trim()) {
    return "";
  }

  if (typeof window === "undefined") {
    return content;
  }

  const parser = new window.DOMParser();
  const documentFragment = parser.parseFromString(
    `<div>${content}</div>`,
    "text/html",
  );
  const wrapper = documentFragment.body.firstElementChild;

  const sanitizeNode = (node) => {
    if (node.nodeType === 3) {
      return escapeHtml(node.textContent || "");
    }

    if (node.nodeType !== 1) {
      return "";
    }

    const tag = node.tagName.toLowerCase();
    const children = Array.from(node.childNodes).map(sanitizeNode).join("");

    if (tag === "script" || tag === "style") {
      return "";
    }

    if (tag === "br") {
      return "<br>";
    }

    if (tag === "b" || tag === "strong") {
      return `<strong>${children}</strong>`;
    }

    if (tag === "i" || tag === "em") {
      return `<em>${children}</em>`;
    }

    if (tag === "u") {
      return `<u>${children}</u>`;
    }

    if (["h1", "h2", "h3", "h4", "p", "ul", "ol", "li"].includes(tag)) {
      return `<${tag}>${children}</${tag}>`;
    }

    if (tag === "div") {
      return children.trim() ? `<p>${children}</p>` : "";
    }

    return children;
  };

  return Array.from(wrapper?.childNodes || [])
    .map(sanitizeNode)
    .join("")
    .replace(/<p><\/p>/g, "")
    .trim();
};

const normalizeFaqAnswerContent = (content = "") => {
  if (!content?.trim()) {
    return "";
  }

  if (hasHtmlTags(content)) {
    return sanitizeFaqHtml(content);
  }

  return convertFaqTextToHtml(content);
};

const getFaqPlainText = (content = "") => {
  const normalizedContent = normalizeFaqAnswerContent(content);

  if (!normalizedContent) {
    return "";
  }

  if (typeof window === "undefined") {
    return normalizedContent.replace(/<[^>]+>/g, " ").trim();
  }

  const parser = new window.DOMParser();
  const documentFragment = parser.parseFromString(
    normalizedContent,
    "text/html",
  );

  return documentFragment.body.textContent?.replace(/\s+/g, " ").trim() || "";
};

const FaqFormattedContent = ({
  content,
  emptyMessage = "No answer available.",
}) => {
  const normalizedContent = normalizeFaqAnswerContent(content);

  if (!normalizedContent) {
    return <p className="mb-0 text-body-secondary">{emptyMessage}</p>;
  }

  return (
    <div
      className="faq-rich-text"
      style={{ textAlign: "start", lineHeight: "1.6" }}
      dangerouslySetInnerHTML={{ __html: normalizedContent }}
    />
  );
};

const FaqAnswerEditor = ({
  id,
  value,
  editorRef,
  selectionRef,
  onChange,
  onFormat,
}) => {
  useEffect(() => {
    const editor = editorRef.current;

    if (!editor) return;

    if (editor.innerHTML !== value) {
      editor.innerHTML = value || "";
    }
  }, [value, editorRef]);

  const syncEditorValue = (rawValue, shouldNormalize = false) => {
    const nextValue = shouldNormalize
      ? normalizeFaqAnswerContent(rawValue)
      : rawValue;

    if (shouldNormalize && editorRef.current && editorRef.current.innerHTML !== nextValue) {
      editorRef.current.innerHTML = nextValue;
    }

    onChange(nextValue);
  };

  return (
    <>
      <style>{FAQ_RICH_TEXT_STYLES}</style>
      <div className="mb-3">
        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-2">
          <CFormLabel htmlFor={id} className="mb-0">
            Answer
          </CFormLabel>
          <small className="text-body-secondary">
            Select text or place your cursor, then use the toolbar.
          </small>
        </div>
        <div className="d-flex flex-wrap gap-2 mb-2">
          {FAQ_FORMATTING_ACTIONS.map((action) => (
            <CButton
              key={action.key}
              type="button"
              color="secondary"
              variant="outline"
              size="sm"
              onMouseDown={(event) => {
                event.preventDefault();
                onFormat(action.key);
              }}
            >
              {action.label}
            </CButton>
          ))}
        </div>
        <div
          id={id}
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          className="form-control faq-rich-editor"
          style={{
            minHeight: "230px",
            overflowY: "auto",
            whiteSpace: "pre-wrap",
          }}
          role="textbox"
          onFocus={() => {
            const selection = window.getSelection();

            if (
              selection?.rangeCount &&
              editorRef.current?.contains(selection.anchorNode)
            ) {
              selectionRef.current = selection.getRangeAt(0).cloneRange();
            }
          }}
          onMouseUp={() => {
            const selection = window.getSelection();

            if (
              selection?.rangeCount &&
              editorRef.current?.contains(selection.anchorNode)
            ) {
              selectionRef.current = selection.getRangeAt(0).cloneRange();
            }
          }}
          onKeyUp={() => {
            const selection = window.getSelection();

            if (
              selection?.rangeCount &&
              editorRef.current?.contains(selection.anchorNode)
            ) {
              selectionRef.current = selection.getRangeAt(0).cloneRange();
            }
          }}
          onInput={(event) => syncEditorValue(event.currentTarget.innerHTML)}
          onBlur={(event) => syncEditorValue(event.currentTarget.innerHTML, true)}
        />
        <small className="text-body-secondary d-block mt-2">
          Supported formatting: headings, bold, italic, bullet lists, and
          numbered lists.
        </small>
      </div>

      <div>
        <CFormLabel className="mb-2">Live Preview</CFormLabel>
        <div
          className="border rounded-3 p-3"
          style={{ minHeight: "120px", backgroundColor: "#f8f9fa" }}
        >
          <FaqFormattedContent
            content={value}
            emptyMessage="Answer preview will appear here."
          />
        </div>
      </div>
    </>
  );
};

const Settings = () => {
  const [activeTab, setActiveTab] = useState("terms");
  const [contentData, setContentData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [editingType, setEditingType] = useState("");
  const [editingContent, setEditingContent] = useState("");
  const [editingTitle, setEditingTitle] = useState("");
  const [editingIsActive, setEditingIsActive] = useState(true);

  // FAQ states
  const [faqs, setFaqs] = useState([]);
  const [faqLoading, setFaqLoading] = useState(false);
  const [faqCurrentPage, setFaqCurrentPage] = useState(1);
  const [faqTotalPages, setFaqTotalPages] = useState(1);
  const [selectedFaq, setSelectedFaq] = useState(null);
  const [showFaqCreateModal, setShowFaqCreateModal] = useState(false);
  const [showFaqEditModal, setShowFaqEditModal] = useState(false);
  const [showFaqDeleteModal, setShowFaqDeleteModal] = useState(false);
  const [createQuestion, setCreateQuestion] = useState("");
  const [createAnswer, setCreateAnswer] = useState("");
  const [createStatus, setCreateStatus] = useState("active");
  const [editQuestion, setEditQuestion] = useState("");
  const [editAnswer, setEditAnswer] = useState("");
  const [editStatus, setEditStatus] = useState("active");
  const [faqSearchTerm, setFaqSearchTerm] = useState("");
  const [faqStatusFilter, setFaqStatusFilter] = useState("");
  const createAnswerRef = useRef(null);
  const editAnswerRef = useRef(null);
  const createSelectionRef = useRef(null);
  const editSelectionRef = useRef(null);

  useEffect(() => {
    fetchContent();
  }, []);
  const FormattedContent = ({ content }) => {
    if (!content) return <p>No content available.</p>;

    const lines = content.split("\n");

    return (
      <div style={{ textAlign: "start" }}>
        {lines.map((line, index) => {
          const numberMatch = line.match(/^(\d+)\.\s*(.*)/);
          if (numberMatch) {
            return (
              <p
                key={index}
                style={{ marginTop: "15px", fontFamily: "Poppins-Medium" }}
              >
                {numberMatch[1]}. {numberMatch[2]}
              </p>
            );
          }

          const subItemMatch = line.match(/^([A-Za-z\s]+):\s*(.*)/);
          if (subItemMatch) {
            return (
              <p
                key={index}
                style={{
                  marginLeft: "5px",
                  fontFamily: "Poppins-Regular",
                  fontSize: "14px",
                }}
              >
                <strong>{subItemMatch[1]}:</strong> {subItemMatch[2]}
              </p>
            );
          }
          return (
            <p
              key={index}
              style={{ fontFamily: "Poppins-Regular", fontSize: "14px" }}
            >
              {line}
            </p>
          );
        })}
      </div>
    );
  };
  const fetchContent = async () => {
    setLoading(true);
    try {
      const contentTypes = ["terms", "privacy", "information"];
      const formattedData = [];

      // Fetch content (terms, privacy, about)
      for (const type of contentTypes) {
        const { response, error } = await apiHelper(
          "GET",
          `/auth/get-content?type=${type}`,
        );

        const isSuccess = response?.data?.status === true;

        if (isSuccess && response?.data?.data) {
          const item = response.data.data;

          if (type === "terms") {
            formattedData.push({
              type: "terms_and_conditions",
              title: item.title || "",
              content: item.content || "",
              is_active: item.is_active ?? true,
            });
          } else if (type === "privacy") {
            formattedData.push({
              type: "privacy_policy",
              title: item.title || "",
              content: item.content || "",
              is_active: item.is_active ?? true,
            });
          } else if (type === "information") {
            formattedData.push({
              type: "about",
              title: item.title || "",
              content: item.content || "",
              is_active: item.is_active ?? true,
            });
          }
        }
      }

      // Fetch FAQs from separate endpoint
      const { response: faqResponse, error: faqError } = await apiHelper(
        "GET",
        "/auth/get-faqs",
      );
      const faqSuccess = faqResponse?.data?.status === true;

      if (faqSuccess && faqResponse?.data?.data) {
        const faqData = faqResponse.data.data;
        const faqItems = Array.isArray(faqData) ? faqData : [];
        const mappedFaqs = faqItems.map((item) => ({
          _id: item._id,
          question: item.question || "",
          answer: item.content || item.answer || "",
          status: item.status || "active",
          createdAt: item.createdAt,
          updatedAt: item.updatedAt,
        }));
        setFaqs(mappedFaqs);
      }

      setContentData(formattedData);
    } catch (err) {
      console.error("Catch Error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const getContentByType = (type) => {
    return contentData.find((item) => item.type === type);
  };

  const handleEdit = (type) => {
    const content = getContentByType(type);
    setEditingType(type);
    setEditingContent(content?.content || "");
    setEditModal(true);
  };

  const handleSave = async () => {
    setSaveLoading(true);
    try {
      const contentBody = {};

      const typeMap = {
        terms_and_conditions: "terms",
        privacy_policy: "privacy",
        about: "information",
      };

      const apiType = typeMap[editingType] || editingType;
      const requestBody = {
        type: apiType,
        content: editingContent,
      };

      const { response, error } = await apiHelper(
        "PATCH",
        "/auth/update-content",
        {},
        requestBody,
      );

      if (response?.data?.status === 1 || response?.data?.status === true) {
        toast.success("Content updated successfully.");
        setEditModal(false);
        fetchContent();
      } else {
        toast.error(
          response?.data?.message || error || "Failed to update content.",
        );
      }
    } catch (err) {
      console.error("Catch Error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  const getFaqStatusBadge = (status) => {
    if (status === "active") {
      return <CBadge className="medium">Active</CBadge>;
    } else {
      return <CBadge className="high">Inactive</CBadge>;
    }
  };

  const handleFaqTabClick = () => {
    setActiveTab("faqs");
  };

  const restoreEditorSelection = (editorRef, selectionRef) => {
    const editor = editorRef.current;

    if (!editor || typeof window === "undefined") {
      return false;
    }

    const selection = window.getSelection();

    if (!selection) {
      return false;
    }

    selection.removeAllRanges();

    if (selectionRef.current) {
      selection.addRange(selectionRef.current);
      return true;
    }

    const range = document.createRange();
    range.selectNodeContents(editor);
    range.collapse(false);
    selection.addRange(range);
    selectionRef.current = range.cloneRange();

    return true;
  };

  const cacheEditorSelection = (editorRef, selectionRef) => {
    if (typeof window === "undefined") {
      return;
    }

    const selection = window.getSelection();

    if (
      !selection?.rangeCount ||
      !editorRef.current?.contains(selection.anchorNode)
    ) {
      return;
    }

    selectionRef.current = selection.getRangeAt(0).cloneRange();
  };

  const getCurrentBlockTag = (editorRef, selectionRef) => {
    const editor = editorRef.current;
    const range = selectionRef.current;

    if (!editor || !range) {
      return "p";
    }

    let node =
      range.startContainer.nodeType === Node.ELEMENT_NODE
        ? range.startContainer
        : range.startContainer.parentElement;

    while (node && node !== editor) {
      const tagName = node.tagName?.toLowerCase();

      if (["h1", "h2", "h3", "h4", "p", "div", "li"].includes(tagName)) {
        return tagName;
      }

      node = node.parentElement;
    }

    return "p";
  };

  const applyFaqFormatting = (formatType, editorRef, selectionRef, setValue) => {
    const editor = editorRef.current;

    if (!editor || typeof document === "undefined") {
      return;
    }

    editor.focus();
    restoreEditorSelection(editorRef, selectionRef);

    switch (formatType) {
      case "heading":
        document.execCommand(
          "formatBlock",
          false,
          getCurrentBlockTag(editorRef, selectionRef) === "h4" ? "p" : "h4",
        );
        break;
      case "bold":
        document.execCommand("bold", false);
        break;
      case "italic":
        document.execCommand("italic", false);
        break;
      case "bullet":
        document.execCommand("insertUnorderedList", false);
        break;
      case "numbered":
        document.execCommand("insertOrderedList", false);
        break;
      default:
        return;
    }

    setValue(editor.innerHTML);
    cacheEditorSelection(editorRef, selectionRef);
  };

  const handleCreateFAQ = async () => {
    const normalizedAnswer = normalizeFaqAnswerContent(createAnswer);

    if (!createQuestion.trim() || !getFaqPlainText(normalizedAnswer)) {
      toast.error("Please fill in both question and answer.");
      return;
    }

    try {
      setFaqLoading(true);

      const { response, error } = await apiHelper(
        "POST",
        "/auth/create-faq",
        {},
        {
          question: createQuestion,
          answer: normalizedAnswer,
        },
      );

      if (error) {
        toast.error(error || "Failed to create FAQ.");
        return;
      }

      if (response?.data?.status === 1 || response?.data?.status === true) {
        toast.success(response.data.message || "FAQ created successfully.");
        fetchContent();
        setShowFaqCreateModal(false);
        setCreateQuestion("");
        setCreateAnswer("");
      } else {
        toast.error(response?.data?.message || "Create failed.");
      }
    } catch (err) {
      console.error("Create error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setFaqLoading(false);
    }
  };

  const handleEditFaq = (faq) => {
    setSelectedFaq(faq);
    setEditQuestion(faq.question);
    setEditAnswer(normalizeFaqAnswerContent(faq.answer));
    setEditStatus(faq.status);
    setShowFaqEditModal(true);
  };

  const handleDeleteFaq = (faq) => {
    setSelectedFaq(faq);
    setShowFaqDeleteModal(true);
  };

  const handleDeleteFaqConfirm = async () => {
    if (!selectedFaq?._id) return;

    try {
      setFaqLoading(true);
      const { response, error } = await apiHelper(
        "DELETE",
        `/auth/delete-faq/${selectedFaq._id}`,
      );

      if (error) {
        toast.error(error || "Failed to delete FAQ.");
        return;
      }

      if (response?.data?.status === 1 || response?.data?.status === true) {
        toast.success(response.data.message || "FAQ deleted successfully.");
        fetchContent();
        setShowFaqDeleteModal(false);
        setSelectedFaq(null);
      } else {
        toast.error(response?.data?.message || "Delete failed.");
      }
    } catch (err) {
      console.error("Delete error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setFaqLoading(false);
    }
  };

  const handleEditFaqSubmit = async () => {
    if (!selectedFaq?._id) return;

    const normalizedAnswer = normalizeFaqAnswerContent(editAnswer);

    if (!editQuestion.trim() || !getFaqPlainText(normalizedAnswer)) {
      toast.error("Please fill in both question and answer.");
      return;
    }

    try {
      setFaqLoading(true);
      const { response, error } = await apiHelper(
        "PATCH",
        `/auth/update-faq/${selectedFaq._id}`,
        {},
        {
          question: editQuestion,
          answer: normalizedAnswer,
        },
      );

      if (error) {
        toast.error(error || "Failed to update FAQ.");
        return;
      }

      if (response?.data?.status === 1 || response?.data?.status === true) {
        toast.success(response.data.message || "FAQ updated successfully.");
        fetchContent();
        setShowFaqEditModal(false);
        setSelectedFaq(null);
        setEditQuestion("");
        setEditAnswer("");
        setEditStatus("active");
      } else {
        toast.error(response?.data?.message || "Update failed.");
      }
    } catch (err) {
      console.error("Update error:", err);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setFaqLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="settingsPage">
        <h4 className="heading mb-3">Content Management</h4>
        <div className="text-center">
          <CSpinner />
        </div>
      </div>
    );
  }

  return (
    <div className="settingsPage">
      <h4 className="heading mb-3">Content Management</h4>
      <CRow className="mb-3">
        <CCol lg={4} md={5} xs={12} className="mb-2">
          <CNav variant="tabs" className="myTabs">
            <CNavItem>
              <CNavLink
                active={activeTab === "terms"}
                onClick={() => setActiveTab("terms")}
              >
                Terms & Conditions
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink
                active={activeTab === "privacy"}
                onClick={() => setActiveTab("privacy")}
              >
                Privacy Policy
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink
                active={activeTab === "information"}
                onClick={() => setActiveTab("information")}
              >
                About
              </CNavLink>
            </CNavItem>
            <CNavItem>
              <CNavLink
                active={activeTab === "faqs"}
                onClick={handleFaqTabClick}
              >
                FAQs
              </CNavLink>
            </CNavItem>
          </CNav>
        </CCol>
        <CCol lg={8} md={7} xs={12} className="mb-2">
          <CTabContent>
            {/* Terms Tab */}
            <CTabPane visible={activeTab === "terms"}>
              <div className="aboutUs">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h1>
                    {getContentByType("terms_and_conditions")?.title ||
                      "Terms & Conditions"}
                  </h1>
                  <CButton
                    color="cta"
                    className="cta cta2"
                    onClick={() => handleEdit("terms_and_conditions")}
                  >
                    <CIcon icon={cilPencil} className="me-2" />
                    Edit
                  </CButton>
                </div>
                <FormattedContent
                  content={getContentByType("terms_and_conditions")?.content}
                />
              </div>
            </CTabPane>

            {/* Privacy Tab */}
            <CTabPane visible={activeTab === "privacy"}>
              <div className="aboutUs">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h1>
                    {getContentByType("privacy_policy")?.title ||
                      "Privacy Policy"}
                  </h1>
                  <CButton
                    color="cta"
                    className="cta cta2"
                    onClick={() => handleEdit("privacy_policy")}
                  >
                    <CIcon icon={cilPencil} className="me-2" />
                    Edit
                  </CButton>
                </div>
                <FormattedContent
                  content={getContentByType("privacy_policy")?.content}
                />
              </div>
            </CTabPane>

            {/* About Tab */}
            <CTabPane visible={activeTab === "information"}>
              <div className="aboutUs">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h1>{getContentByType("about")?.title || "About"}</h1>
                  <CButton
                    color="cta"
                    className="cta cta2"
                    onClick={() => handleEdit("about")}
                  >
                    <CIcon icon={cilPencil} className="me-2" />
                    Edit
                  </CButton>
                </div>
                <FormattedContent
                  content={getContentByType("about")?.content}
                />
              </div>
            </CTabPane>

            {/* FAQs Tab */}
            <CTabPane visible={activeTab === "faqs"}>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h4 className="heading">FAQ's</h4>
                <CButton
                  color="cta"
                  className="cta cta2"
                  onClick={() => setShowFaqCreateModal(true)}
                >
                  <CIcon icon={cilPlus} className="me-2" />
                  Create FAQ
                </CButton>
              </div>

              {faqLoading ? (
                <div className="text-center">
                  <CSpinner />
                </div>
              ) : (
                <CAccordion>
                  {faqs.map((faq) => (
                    <CAccordionItem key={faq._id} itemKey={faq._id}>
                      <CAccordionHeader>
                        <div className="d-flex justify-content-between align-items-center w-100">
                          <span
                            className="flex-grow-1 me-2"
                            style={{ wordBreak: "break-word" }}
                          >
                            {faq.question}
                          </span>
                          {/* <span className="px-2 flex-shrink-0">
                            {getFaqStatusBadge(faq.status)}
                          </span> */}
                        </div>
                      </CAccordionHeader>
                      <CAccordionBody>
                        <FaqFormattedContent content={faq.answer} />
                        <div className="mt-3 d-flex justify-content-end flex-wrap gap-2">
                          <CButton
                            size="sm"
                            className="medium"
                            onClick={() => handleEditFaq(faq)}
                          >
                            <CIcon icon={cilPencil} />
                          </CButton>
                          <CButton
                            size="sm"
                            className="high"
                            onClick={() => handleDeleteFaq(faq)}
                          >
                            <CIcon icon={cilTrash} />
                          </CButton>
                        </div>
                      </CAccordionBody>
                    </CAccordionItem>
                  ))}
                </CAccordion>
              )}
              {!faqLoading && faqs.length === 0 && faqSearchTerm && (
                <div className="text-center">No FAQs match your search</div>
              )}
              {!faqLoading && faqs.length === 0 && (
                <div className="text-center">No FAQs found</div>
              )}
            </CTabPane>
          </CTabContent>
        </CCol>
      </CRow>

      {/* Edit Modal */}
      <CModal visible={editModal} onClose={() => setEditModal(false)}>
        <CModalHeader>
          Edit{" "}
          {editingType === "terms_and_conditions"
            ? "Terms & Conditions"
            : "Privacy Policy"}
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <CFormLabel htmlFor="editTitle">Title</CFormLabel>
            <CFormInput
              id="editTitle"
              value={editingTitle}
              onChange={(e) => setEditingTitle(e.target.value)}
              placeholder="Enter title here..."
            />
          </div>
          <div className="mb-3">
            <CFormLabel htmlFor="editContent">Content</CFormLabel>
            <CFormTextarea
              id="editContent"
              rows={10}
              value={editingContent}
              onChange={(e) => setEditingContent(e.target.value)}
              placeholder="Enter content here..."
            />
          </div>
          {/* <CFormCheck
            id="editIsActive"
            label="Active"
            checked={editingIsActive}
            onChange={(e) => setEditingIsActive(e.target.checked)}
          /> */}
        </CModalBody>
        <CModalFooter>
          <div className="d_flexBetween gap-2 d-flex">
            <CButton
              color="secondary"
              onClick={() => setEditModal(false)}
              style={{ borderRadius: "32px" }}
            >
              Cancel
            </CButton>
            <CButton
              color="cta"
              className="cta cta2"
              onClick={handleSave}
              disabled={saveLoading}
            >
              {saveLoading ? <CSpinner size="sm" /> : "Save"}
            </CButton>
          </div>
        </CModalFooter>
      </CModal>

      {/* Create FAQ Modal */}
      <CModal
        visible={showFaqCreateModal}
        onClose={() => setShowFaqCreateModal(false)}
      >
        <CModalHeader>
          <CModalTitle>Create FAQ</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <CFormLabel htmlFor="faqQuestion">Question</CFormLabel>
            <CFormInput
              type="text"
              id="faqQuestion"
              value={createQuestion}
              onChange={(e) => setCreateQuestion(e.target.value)}
              placeholder="Enter FAQ question"
            />
          </div>
          <FaqAnswerEditor
            id="faqAnswer"
            value={createAnswer}
            editorRef={createAnswerRef}
            selectionRef={createSelectionRef}
            onChange={setCreateAnswer}
            onFormat={(formatType) =>
              applyFaqFormatting(
                formatType,
                createAnswerRef,
                createSelectionRef,
                setCreateAnswer,
              )
            }
          />
        </CModalBody>
        <CModalFooter>
          <div className="d_flexBetween d-flex gap-2">
            <CButton
              color="secondary"
              onClick={() => setShowFaqCreateModal(false)}
              style={{ borderRadius: "32px" }}
            >
              Cancel
            </CButton>
            <CButton
              className="cta cta2"
              color="cta"
              onClick={handleCreateFAQ}
              disabled={faqLoading}
            >
              {faqLoading ? <CSpinner size="sm" /> : "Create"}
            </CButton>
          </div>
        </CModalFooter>
      </CModal>

      {/* Edit FAQ Modal */}
      <CModal
        visible={showFaqEditModal}
        onClose={() => setShowFaqEditModal(false)}
        className="modal-dialog-scrollable"
      >
        <CModalHeader>
          <CModalTitle>Edit FAQ</CModalTitle>
        </CModalHeader>
        <CModalBody>
          <div className="mb-3">
            <CFormLabel htmlFor="editFaqQuestion">Question</CFormLabel>
            <CFormInput
              type="text"
              id="editFaqQuestion"
              value={editQuestion}
              onChange={(e) => setEditQuestion(e.target.value)}
              placeholder="Enter FAQ question"
            />
          </div>
          <FaqAnswerEditor
            id="editFaqAnswer"
            value={editAnswer}
            editorRef={editAnswerRef}
            selectionRef={editSelectionRef}
            onChange={setEditAnswer}
            onFormat={(formatType) =>
              applyFaqFormatting(
                formatType,
                editAnswerRef,
                editSelectionRef,
                setEditAnswer,
              )
            }
          />
        </CModalBody>
        <CModalFooter>
          <div className="d_flexBetween d-flex gap-2">
            <CButton
              color="secondary"
              onClick={() => setShowFaqEditModal(false)}
              style={{ borderRadius: "32px" }}
            >
              Cancel
            </CButton>
            <CButton
              className="cta cta2"
              color="cta"
              onClick={handleEditFaqSubmit}
              disabled={faqLoading}
            >
              {faqLoading ? <CSpinner size="sm" /> : "Update"}
            </CButton>
          </div>
        </CModalFooter>
      </CModal>

      {/* Delete FAQ Modal */}
      <CModal
        visible={showFaqDeleteModal}
        onClose={() => setShowFaqDeleteModal(false)}
      >
        <CModalHeader>
          <CModalTitle>Delete FAQ</CModalTitle>
        </CModalHeader>
        <CModalBody>
          Are you sure you want to delete this FAQ? This action cannot be
          undone.
        </CModalBody>
        <CModalFooter>
          <div className="d_flexBetween d-flex gap-2">
            <CButton
              color="secondary"
              onClick={() => setShowFaqDeleteModal(false)}
              style={{ borderRadius: "32px" }}
            >
              Cancel
            </CButton>
            <CButton
              className="high"
              color=""
              onClick={handleDeleteFaqConfirm}
              disabled={faqLoading}
              style={{ borderRadius: "32px" }}
            >
              {faqLoading ? "Deleting..." : "Delete"}
            </CButton>
          </div>
        </CModalFooter>
      </CModal>
    </div>
  );
};

export default Settings;
