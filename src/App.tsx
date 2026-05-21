import { useState, useRef, useEffect, useCallback } from 'react'

interface FormData {
  title: string
  sellingPoint: string
  salePrice: number | ''
  originalPrice: number | ''
  discountTag: string
}

interface GeneratedTexts {
  marketingTitle: string
  benefit1: string
  benefit2: string
  benefit3: string
  promoText: string
}

function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [imageData, setImageData] = useState<HTMLImageElement | null>(null)
  const [imagePreview, setImagePreview] = useState<string>('')
  const [formData, setFormData] = useState<FormData>({
    title: '',
    sellingPoint: '',
    salePrice: '',
    originalPrice: '',
    discountTag: '',
  })
  const [generatedTexts, setGeneratedTexts] = useState<GeneratedTexts>({
    marketingTitle: '',
    benefit1: '',
    benefit2: '',
    benefit3: '',
    promoText: '',
  })
  const [editableTexts, setEditableTexts] = useState<GeneratedTexts>({
    marketingTitle: '',
    benefit1: '',
    benefit2: '',
    benefit3: '',
    promoText: '',
  })
  const [toast, setToast] = useState<string>('')

  const showToast = useCallback((message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 2500)
  }, [])

  const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.type !== 'image/jpeg' && file.type !== 'image/png') {
      showToast('请上传 JPG 或 PNG 格式的图片')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      const img = new Image()
      img.onload = () => {
        setImageData(img)
        setImagePreview(event.target?.result as string)
      }
      img.src = event.target?.result as string
    }
    reader.readAsDataURL(file)
  }, [showToast])

  const removeImage = useCallback(() => {
    setImageData(null)
    setImagePreview('')
  }, [])

  const drawCanvas = useCallback(() => {
    if (!imageData || !canvasRef.current) {
      showToast('请先上传商品图')
      return false
    }

    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return false

    const title = formData.title || ''
    const salePrice = typeof formData.salePrice === 'number' ? formData.salePrice : 0
    const originalPrice = typeof formData.originalPrice === 'number' ? formData.originalPrice : 0
    const discountTag = formData.discountTag || ''

    ctx.clearRect(0, 0, 400, 400)

    const imgRatio = imageData.width / imageData.height
    let drawWidth: number, drawHeight: number, drawX: number, drawY: number

    if (imgRatio > 1) {
      drawHeight = 400
      drawWidth = drawHeight * imgRatio
      drawX = (400 - drawWidth) / 2
      drawY = 0
    } else {
      drawWidth = 400
      drawHeight = drawWidth / imgRatio
      drawX = 0
      drawY = (400 - drawHeight) / 2
    }

    ctx.drawImage(imageData, drawX, drawY, drawWidth, drawHeight)

    ctx.fillStyle = 'rgba(0, 0, 0, 0.5)'
    ctx.fillRect(0, 0, 400, 60)

    const displayTitle = title.length > 10 ? title.substring(0, 10) : title
    ctx.font = 'bold 22px -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillStyle = '#fff'
    ctx.strokeStyle = '#000'
    ctx.lineWidth = 3
    ctx.strokeText(displayTitle, 200, 40)
    ctx.fillText(displayTitle, 200, 40)

    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)'
    ctx.fillRect(0, 300, 400, 100)

    ctx.fillStyle = '#FF6B6B'
    ctx.font = 'bold 42px -apple-system, BlinkMacSystemFont, sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(`¥${salePrice}`, 200, 355)

    if (originalPrice > 0) {
      ctx.font = '18px -apple-system, BlinkMacSystemFont, sans-serif'
      ctx.fillStyle = '#999'
      ctx.textAlign = 'left'
      ctx.beginPath()
      ctx.moveTo(110, 345)
      ctx.lineTo(190, 345)
      ctx.stroke()
      ctx.fillText(`¥${originalPrice}`, 110, 350)
    }

    if (discountTag) {
      const tagWidth = discountTag.length * 18 + 20
      ctx.fillStyle = '#FF6B6B'
      ctx.beginPath()
      ctx.moveTo(400 - tagWidth - 10, 10)
      ctx.lineTo(400 - 10, 10)
      ctx.lineTo(400 - 10, 50)
      ctx.lineTo(400 - tagWidth - 10, 50)
      ctx.closePath()
      ctx.fill()

      ctx.fillStyle = '#fff'
      ctx.font = 'bold 14px -apple-system, BlinkMacSystemFont, sans-serif'
      ctx.textAlign = 'center'
      ctx.fillText(discountTag, 400 - tagWidth / 2 - 10, 35)
    }

    return true
  }, [imageData, formData, showToast])

  const generateTexts = useCallback(() => {
    const title = formData.title || '商品'
    const salePrice = typeof formData.salePrice === 'number' ? formData.salePrice : 0

    const texts: GeneratedTexts = {
      marketingTitle: `${title}限时特惠`,
      benefit1: '超值性价比',
      benefit2: '品质保障',
      benefit3: '快速发货',
      promoText: `仅需¥${salePrice}！立即抢购`,
    }

    setGeneratedTexts(texts)
    setEditableTexts(texts)
  }, [formData])

  const handleSubmit = useCallback((e: React.FormEvent) => {
    e.preventDefault()
    if (!imageData) {
      showToast('请先上传商品图')
      return
    }
    if (drawCanvas()) {
      generateTexts()
      showToast('生成成功！')
    }
  }, [imageData, drawCanvas, generateTexts, showToast])

  const handleCopy = useCallback(() => {
    const texts = [
      `【营销标题】${editableTexts.marketingTitle}`,
      `【卖点1】${editableTexts.benefit1}`,
      `【卖点2】${editableTexts.benefit2}`,
      `【卖点3】${editableTexts.benefit3}`,
      `【促销语】${editableTexts.promoText}`,
    ].join('\n')

    navigator.clipboard.writeText(texts).then(() => {
      showToast('文案已复制到剪贴板')
    }).catch(() => {
      showToast('复制失败，请手动复制')
    })
  }, [editableTexts, showToast])

  const handleReset = useCallback(() => {
    if (!generatedTexts.marketingTitle) {
      showToast('请先生成文案')
      return
    }
    setEditableTexts(generatedTexts)
    showToast('已重置为生成草稿')
  }, [generatedTexts, showToast])

  const handleDownload = useCallback(() => {
    if (!imageData || !canvasRef.current) {
      showToast('请先生成主图')
      return
    }

    const link = document.createElement('a')
    link.download = '商品主图.png'
    link.href = canvasRef.current.toDataURL('image/png')
    link.click()
    showToast('主图已下载')
  }, [imageData, showToast])

  useEffect(() => {
    if (!imageData) return
    drawCanvas()
  }, [])

  return (
    <div style={styles.container}>
      <div style={styles.leftPanel}>
        <h2 style={styles.panelTitle}>📦 商品信息</h2>
        <form onSubmit={handleSubmit}>
          <div style={styles.formGroup}>
            <label style={styles.label}>商品图片</label>
            <div
              style={{
                ...styles.uploadArea,
                ...(imagePreview ? styles.uploadAreaHasImage : {}),
              }}
              onClick={() => document.getElementById('imageInput')?.click()}
            >
              {imagePreview ? (
                <>
                  <img src={imagePreview} style={styles.previewThumb} />
                  <button
                    type="button"
                    style={styles.removeImageBtn}
                    onClick={(e) => {
                      e.stopPropagation()
                      removeImage()
                    }}
                  >
                    ×
                  </button>
                </>
              ) : (
                <>
                  <svg style={styles.uploadIcon} viewBox="0 0 24 24">
                    <path d="M19 7v2.99s-1.99.01-2 0V7h-3s.01-1.99 0-2h3V2h2v3h3v2h-3zm-3 4V8h-3V5H5c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2v-8h-3zM5 19l3-4 2 3 3-4 4 5H5z" />
                  </svg>
                  <p style={styles.uploadText}>
                    点击上传图片<br />
                    <span style={styles.uploadTextHighlight}>支持 JPG、PNG 格式</span>
                  </p>
                </>
              )}
            </div>
            <input
              id="imageInput"
              type="file"
              accept="image/jpeg,image/png"
              onChange={handleImageUpload}
              style={{ display: 'none' }}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              商品标题 <span style={styles.required}>*</span>
            </label>
            <input
              type="text"
              maxLength={30}
              placeholder="请输入商品标题（限30字）"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>核心卖点</label>
            <input
              type="text"
              maxLength={20}
              placeholder="如：爆款热销、明星同款"
              value={formData.sellingPoint}
              onChange={(e) => setFormData({ ...formData, sellingPoint: e.target.value })}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>
              促销价格 <span style={styles.required}>*</span>
            </label>
            <input
              type="number"
              placeholder="请输入促销价格"
              value={formData.salePrice}
              onChange={(e) => setFormData({ ...formData, salePrice: e.target.value ? parseFloat(e.target.value) : '' })}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>原价</label>
            <input
              type="number"
              placeholder="选填"
              value={formData.originalPrice}
              onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value ? parseFloat(e.target.value) : '' })}
              style={styles.input}
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>折扣标签</label>
            <input
              type="text"
              placeholder="如：限时5折、爆款直降"
              value={formData.discountTag}
              onChange={(e) => setFormData({ ...formData, discountTag: e.target.value })}
              style={styles.input}
            />
          </div>

          <button type="submit" style={styles.btnGenerate}>
            🎨 生成主图与文案
          </button>
        </form>
      </div>

      <div style={styles.rightPanel}>
        <div style={styles.previewCard}>
          <h2 style={styles.panelTitle}>🖼️ 主图预览</h2>
          <div style={styles.canvasContainer}>
            <canvas ref={canvasRef} width={400} height={400} style={styles.canvas} />
          </div>
        </div>

        <div style={styles.previewCard}>
          <h2 style={styles.panelTitle}>✍️ 营销文案</h2>
          <div style={styles.textCards}>
            <TextItem
              label="营销标题"
              value={editableTexts.marketingTitle}
              onChange={(value) => setEditableTexts({ ...editableTexts, marketingTitle: value })}
            />
            <TextItem
              label="卖点1"
              value={editableTexts.benefit1}
              onChange={(value) => setEditableTexts({ ...editableTexts, benefit1: value })}
            />
            <TextItem
              label="卖点2"
              value={editableTexts.benefit2}
              onChange={(value) => setEditableTexts({ ...editableTexts, benefit2: value })}
            />
            <TextItem
              label="卖点3"
              value={editableTexts.benefit3}
              onChange={(value) => setEditableTexts({ ...editableTexts, benefit3: value })}
            />
            <TextItem
              label="促销语"
              value={editableTexts.promoText}
              onChange={(value) => setEditableTexts({ ...editableTexts, promoText: value })}
            />
          </div>
          <div style={styles.btnGroup}>
            <button type="button" style={styles.btnSecondary} onClick={handleCopy}>
              📋 复制文案
            </button>
            <button type="button" style={styles.btnSecondary} onClick={handleReset}>
              🔄 重置为生成草稿
            </button>
            <button type="button" style={styles.btnDownload} onClick={handleDownload}>
              ⬇️ 下载主图
            </button>
          </div>
        </div>
      </div>

      {toast && <div style={{ ...styles.toast, opacity: 1 }}>{toast}</div>}
    </div>
  )
}

interface TextItemProps {
  label: string
  value: string
  onChange: (value: string) => void
}

function TextItem({ label, value, onChange }: TextItemProps) {
  return (
    <div style={styles.textItem}>
      <label style={styles.textItemLabel}>{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        style={styles.textItemInput}
      />
    </div>
  )
}

const styles: { [key: string]: React.CSSProperties } = {
  container: {
    display: 'flex',
    gap: '24px',
    maxWidth: '1200px',
    margin: '0 auto',
    flexWrap: 'wrap',
  },
  leftPanel: {
    width: '360px',
    flexShrink: 0,
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
    height: 'fit-content',
  },
  rightPanel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
    minWidth: '300px',
  },
  panelTitle: {
    fontSize: '20px',
    fontWeight: 600,
    color: '#1a1a2e',
    marginBottom: '20px',
    paddingBottom: '12px',
    borderBottom: '2px solid #f0f0f0',
  },
  formGroup: {
    marginBottom: '18px',
  },
  label: {
    display: 'block',
    fontSize: '14px',
    fontWeight: 500,
    color: '#333',
    marginBottom: '8px',
  },
  required: {
    color: '#ff4757',
  },
  input: {
    width: '100%',
    padding: '12px 14px',
    border: '2px solid #e8e8e8',
    borderRadius: '10px',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  uploadArea: {
    border: '2px dashed #d1d1d1',
    borderRadius: '12px',
    padding: '24px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    position: 'relative',
    overflow: 'hidden',
  },
  uploadAreaHasImage: {
    padding: '0',
    borderStyle: 'solid',
  },
  uploadIcon: {
    width: '48px',
    height: '48px',
    margin: '0 auto 12px',
    fill: '#ccc',
  },
  uploadText: {
    fontSize: '14px',
    color: '#888',
  },
  uploadTextHighlight: {
    color: '#667eea',
    fontWeight: 500,
  },
  previewThumb: {
    width: '100%',
    height: '180px',
    objectFit: 'cover',
    display: 'block',
  },
  removeImageBtn: {
    position: 'absolute',
    top: '8px',
    right: '8px',
    width: '28px',
    height: '28px',
    backgroundColor: 'rgba(0,0,0,0.6)',
    border: 'none',
    borderRadius: '50%',
    color: '#fff',
    fontSize: '18px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0,
    transition: 'opacity 0.3s',
  },
  btnGenerate: {
    width: '100%',
    padding: '14px',
    background: 'linear-gradient(135deg, #FF6B6B 0%, #ff4757 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '16px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(255, 107, 107, 0.4)',
  },
  previewCard: {
    backgroundColor: '#fff',
    borderRadius: '16px',
    padding: '24px',
    boxShadow: '0 10px 40px rgba(0,0,0,0.15)',
  },
  canvasContainer: {
    display: 'flex',
    justifyContent: 'center',
    marginBottom: '20px',
  },
  canvas: {
    borderRadius: '12px',
    boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
    maxWidth: '100%',
  },
  textCards: {
    backgroundColor: '#f8f9fa',
    borderRadius: '12px',
    padding: '20px',
  },
  textItem: {
    marginBottom: '14px',
  },
  textItemLabel: {
    display: 'block',
    fontSize: '12px',
    color: '#666',
    marginBottom: '6px',
  },
  textItemInput: {
    width: '100%',
    padding: '10px 12px',
    border: '1px solid #e0e0e0',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.3s',
  },
  btnGroup: {
    display: 'flex',
    gap: '12px',
    marginTop: '20px',
    flexWrap: 'wrap',
  },
  btnSecondary: {
    flex: 1,
    padding: '12px',
    backgroundColor: '#fff',
    color: '#667eea',
    border: '2px solid #667eea',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minWidth: '120px',
  },
  btnDownload: {
    flex: 1,
    padding: '12px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    color: '#fff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)',
    minWidth: '120px',
  },
  toast: {
    position: 'fixed',
    top: '20px',
    left: '50%',
    transform: 'translateX(-50%)',
    backgroundColor: '#333',
    color: '#fff',
    padding: '14px 28px',
    borderRadius: '10px',
    fontSize: '14px',
    zIndex: 1000,
    boxShadow: '0 4px 20px rgba(0,0,0,0.2)',
    animation: 'toastIn 0.3s ease',
  },
}

export default App
