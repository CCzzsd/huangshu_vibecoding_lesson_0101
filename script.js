// 全局变量
let originalImage = null;
let canvas = null;
let ctx = null;

// DOM元素
let fileInput = null;
let fileName = null;
let subtitleHeightInput = null;
let fontSizeInput = null;
let fontColorInput = null;
let outlineColorInput = null;
let subtitleTextarea = null;
let generateBtn = null;
let saveBtn = null;

// 初始化函数
document.addEventListener('DOMContentLoaded', function() {
    // 获取DOM元素
    fileInput = document.getElementById('fileInput');
    fileName = document.getElementById('fileName');
    subtitleHeightInput = document.getElementById('subtitleHeight');
    fontSizeInput = document.getElementById('fontSize');
    fontColorInput = document.getElementById('fontColor');
    outlineColorInput = document.getElementById('outlineColor');
    subtitleTextarea = document.getElementById('subtitleText');
    generateBtn = document.getElementById('generateBtn');
    saveBtn = document.getElementById('saveBtn');
    canvas = document.getElementById('canvas');
    ctx = canvas.getContext('2d');
    
    // 事件监听
    fileInput.addEventListener('change', handleFileUpload);
    generateBtn.addEventListener('click', generateSubtitleImage);
    saveBtn.addEventListener('click', saveImage);
    
    // 初始状态
    saveBtn.disabled = true;
});

// 处理文件上传
function handleFileUpload(e) {
    const file = e.target.files[0];
    if (file) {
        fileName.textContent = file.name;
        const reader = new FileReader();
        
        reader.onload = function(event) {
            const img = new Image();
            img.onload = function() {
                originalImage = img;
                // 调整Canvas大小
                canvas.width = img.width;
                canvas.height = img.height;
                // 绘制原图
                ctx.drawImage(img, 0, 0);
                saveBtn.disabled = true;
            };
            img.src = event.target.result;
        };
        
        reader.readAsDataURL(file);
    } else {
        fileName.textContent = '';
        originalImage = null;
        canvas.width = 0;
        canvas.height = 0;
        saveBtn.disabled = true;
    }
}

// 生成字幕图片
function generateSubtitleImage() {
    if (!originalImage) {
        alert('请先选择图片文件');
        return;
    }
    
    // 获取配置参数
    const subtitleHeight = parseInt(subtitleHeightInput.value);
    const fontSize = parseInt(fontSizeInput.value);
    const fontColor = fontColorInput.value;
    const outlineColor = outlineColorInput.value;
    const subtitleText = subtitleTextarea.value;
    
    if (!subtitleText.trim()) {
        alert('请输入字幕文本');
        return;
    }
    
    // 分割文本为多行
    const lines = subtitleText.split('\n').filter(line => line.trim() !== '');
    if (lines.length === 0) {
        alert('请输入有效的字幕文本');
        return;
    }
    
    // 保持Canvas尺寸与原图一致
    canvas.width = originalImage.width;
    canvas.height = originalImage.height;
    
    // 绘制原图
    ctx.drawImage(originalImage, 0, 0);
    
    // 绘制右上角水印
    drawWatermark();
    
    // 计算文字区域位置（叠加在图片底部上方）
    // 确保文字不会超出图片顶部
    let totalSubtitleHeight = subtitleHeight * lines.length;
    let y = Math.max(0, originalImage.height - totalSubtitleHeight);
    
    // 绘制字幕
    lines.forEach(line => {
        // 确保y坐标在图片范围内
        if (y + subtitleHeight <= originalImage.height) {
            // 绘制半透明蒙层背景
            ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
            ctx.fillRect(0, y, canvas.width, subtitleHeight);
            
            // 设置字体样式
            ctx.font = `${fontSize}px Arial`;
            ctx.textAlign = 'center';
            
            // 绘制文字轮廓
            ctx.strokeStyle = outlineColor;
            ctx.lineWidth = 2;
            ctx.strokeText(line, canvas.width / 2, y + subtitleHeight / 2 + fontSize / 3);
            
            // 绘制文字填充
            ctx.fillStyle = fontColor;
            ctx.fillText(line, canvas.width / 2, y + subtitleHeight / 2 + fontSize / 3);
        }
        
        // 移动到下一行
        y += subtitleHeight;
    });
    
    // 调试信息
    console.log('图片生成完成，水印已添加');
    console.log('Canvas尺寸:', canvas.width, 'x', canvas.height);
    
    saveBtn.disabled = false;
}

// 绘制水印
function drawWatermark() {
    const watermarkText = 'CZ';
    const watermarkSize = 40;
    const padding = 20;
    
    ctx.save();
    ctx.font = `bold ${watermarkSize}px Arial`;
    
    // 提高水印可见性
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.textAlign = 'right';
    ctx.textBaseline = 'top';
    
    // 绘制水印文字
    ctx.fillText(watermarkText, canvas.width - padding, padding);
    
    // 添加文字阴影增加立体感
    ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
    ctx.shadowBlur = 2;
    ctx.shadowOffsetX = 1;
    ctx.shadowOffsetY = 1;
    
    ctx.fillText(watermarkText, canvas.width - padding, padding);
    ctx.restore();
}

// 保存图片
function saveImage() {
    if (!canvas.width || !canvas.height) {
        alert('没有可保存的图片');
        return;
    }
    
    // 创建下载链接
    const link = document.createElement('a');
    link.download = 'subtitle_image.png';
    link.href = canvas.toDataURL('image/png');
    link.click();
}