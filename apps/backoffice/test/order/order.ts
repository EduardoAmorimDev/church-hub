/** invariant: true only when the document has the elements in this order. */
export const inDocumentOrder = (elements: ReadonlyArray<Element>): boolean =>
  elements.every((element, index) => {
    const next = elements[index + 1]
    return (
      !next ||
      (element.compareDocumentPosition(next) &
        Node.DOCUMENT_POSITION_FOLLOWING) !==
        0
    )
  })
