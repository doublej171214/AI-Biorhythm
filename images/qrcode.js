


function drawQRCode(ctx, x, y, size, text) {
  
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x, y, size, size);
  
  
  ctx.strokeStyle = '#000000';
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, size, size);
  
  
  drawPositioningPattern(ctx, x + size*0.1, y + size*0.1, size*0.2);
  
  drawPositioningPattern(ctx, x + size*0.7, y + size*0.1, size*0.2);
  
  drawPositioningPattern(ctx, x + size*0.1, y + size*0.7, size*0.2);
  
  
  ctx.fillStyle = '#07C160'; 
  ctx.fillRect(x + size*0.3, y + size*0.3, size*0.4, size*0.4);
  
  
  ctx.fillStyle = '#ffffff';
  ctx.font = `${size*0.08}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text || '生物节律', x + size*0.5, y + size*0.5);
  
  
  ctx.fillStyle = '#000000';
  for (let i = 0; i < 100; i++) {
    const dotX = x + size * (0.1 + Math.random() * 0.8);
    const dotY = y + size * (0.1 + Math.random() * 0.8);
    const dotSize = size * 0.02;
    
    
    if (isInPositioningArea(dotX, dotY, x, y, size) || 
        isInCenterArea(dotX, dotY, x, y, size)) {
      continue;
    }
    
    ctx.fillRect(dotX, dotY, dotSize, dotSize);
  }
}


function drawPositioningPattern(ctx, x, y, size) {
  
  ctx.fillStyle = '#000000';
  ctx.fillRect(x, y, size, size);
  
  
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x + size*0.2, y + size*0.2, size*0.6, size*0.6);
  
  
  ctx.fillStyle = '#000000';
  ctx.fillRect(x + size*0.3, y + size*0.3, size*0.4, size*0.4);
}


function isInPositioningArea(dotX, dotY, x, y, size) {
  
  if (dotX >= x + size*0.1 && dotX <= x + size*0.3 && 
      dotY >= y + size*0.1 && dotY <= y + size*0.3) {
    return true;
  }
  
  if (dotX >= x + size*0.7 && dotX <= x + size*0.9 && 
      dotY >= y + size*0.1 && dotY <= y + size*0.3) {
    return true;
  }
  
  if (dotX >= x + size*0.1 && dotX <= x + size*0.3 && 
      dotY >= y + size*0.7 && dotY <= y + size*0.9) {
    return true;
  }
  return false;
}


function isInCenterArea(dotX, dotY, x, y, size) {
  return (dotX >= x + size*0.3 && dotX <= x + size*0.7 && 
          dotY >= y + size*0.3 && dotY <= y + size*0.7);
}

module.exports = {
  drawQRCode
}; 