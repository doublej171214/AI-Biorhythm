
function drawMbtiAvatarOnCtx(ctx, options) {
  const {
    ei = 0, sn = 0, tf = 0, jp = 0,
    action = 'normal', frame = 0,
    x = 60, y = 110, scale = 1,
    isBlinking = false,
    direction = 'right',
    nearestTarget = null
  } = options;
  const width = 120 * scale, height = 200 * scale;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  
  
  if (direction === 'right') {
    
    ctx.scale(-1, 1);
  }
  
  
  let color = '#cccccc';
  if (tf === 0) color = '#4A90E2'; 
  if (tf === 1) color = '#F45B69'; 
  
  let rightBrowY = -26;
  if (action === 'raiseEyebrow') {
    const browFrames = [-26, -30, -32, -30, -26];
    rightBrowY = browFrames[frame % 5];
  }
  
  let danceY = 0;
  if (action === 'dance') {
    danceY = Math.abs(Math.sin(2 * Math.PI * (frame % 16) / 16)+1) * 18;
  }
  
  let walkArmAngle = 0, walkFootY = 0;
  let leftFootAngle = 0, rightFootAngle = 0;
  if (action === 'walk') {
    
    let t = (frame % 24) / 24;
    
    let swing = Math.sin(t * 2 * Math.PI);
    let easeSwing = Math.sign(swing) * Math.pow(Math.abs(swing), 0.7);
    
    let minAngle = Math.PI/6; 
    let maxAngle = -Math.PI/3; 
    
    let leftArmAngle = ((maxAngle - minAngle) / 2) * easeSwing + (maxAngle + minAngle) / 2;
    leftArmAngle += 0.08 * Math.sin(t * 4 * Math.PI);
    
    let rightArmAngle = ((maxAngle - minAngle) / 2) * -easeSwing + (maxAngle + minAngle) / 2;
    rightArmAngle += 0.08 * Math.sin(t * 4 * Math.PI + Math.PI);
    
    let maxFootAngle = Math.PI/8; 
    
    rightFootAngle = maxFootAngle * easeSwing;
    
    leftFootAngle = -maxFootAngle * easeSwing;
    
    walkFootY = Math.sin(2 * Math.PI * (frame % 24) / 24) * 4;
    
    walkArmAngle = leftArmAngle;
    
  }
  ctx.translate(0, -danceY);
  
  if (sn === 1) {
    
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(40, 40);
    ctx.lineTo(-40, 40);
    ctx.closePath();
    ctx.setFillStyle(color);
    ctx.fill();
  } else {
    
    ctx.beginPath();
    ctx.arc(0, 0, 40, 0, 2 * Math.PI);
    ctx.setFillStyle(color);
    ctx.fill();
  }
  
  let eyeR = 13;
  
  let blinkType = 'open';
  if (isBlinking) {
    const blinkFrames = ['open', 'half', 'close', 'half', 'open'];
    blinkType = blinkFrames[frame % 5];
  }
  
  
  const offsetX = -3; 
  
  
  const eyes = [
    { x: -12 + offsetX, y: -10 }, 
    { x: 12 + offsetX, y: -10 }   
  ];
  
  
  let pupilOffset = 0;
  if (action === 'walk') {
    
    pupilOffset = 4; 
  } else if (nearestTarget && action !== 'blink' && action !== 'raiseEyebrow') {
    
    
    const targetDirX = nearestTarget.x - x;
    
    
    if ((targetDirX > 0 && direction === 'left') || (targetDirX < 0 && direction === 'right')) {
      pupilOffset = 4; 
    } else {
      pupilOffset = -2; 
    }
  }
  eyes.forEach(({x, y}, index) => {
    if (blinkType === 'close') {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(x - eyeR, y);
      ctx.lineTo(x + eyeR, y);
      ctx.setStrokeStyle('#222');
      ctx.setLineWidth(3);
      ctx.stroke();
      ctx.restore();
    } else {
      let r = eyeR;
      if (blinkType === 'half') r = eyeR * 0.5;
      if (ei === 0) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, 2 * Math.PI);
        ctx.setFillStyle('#fff');
        ctx.fill();
        
        
        let pupilX = x;
        if (index === 0) pupilX = x + 2; 
        if (index === 1) pupilX = x - 2; 
        
        
        if (action === 'walk') {
          
          pupilX = index === 0 ? x + pupilOffset : x - pupilOffset;
        }
        
        ctx.beginPath();
        ctx.arc(pupilX, y, r/2.5, 0, 2 * Math.PI);
        ctx.setFillStyle('#222');
        ctx.fill();
        ctx.restore();
      } else if (ei === 1) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI);
        ctx.lineTo(x - r, y);
        ctx.lineTo(x + r, y);
        ctx.closePath();
        ctx.setFillStyle('#fff');
        ctx.fill();
        
        
        let pupilX = x;
        if (index === 0) pupilX = x + 2; 
        if (index === 1) pupilX = x - 2; 
        
        
        if (action === 'walk') {
          
          pupilX = index === 0 ? x + pupilOffset : x - pupilOffset;
        }
        
        ctx.beginPath();
        ctx.arc(pupilX, y, r/2.5, 0, Math.PI);
        ctx.lineTo(pupilX - r/2.5, y);
        ctx.lineTo(pupilX + r/2.5, y);
        ctx.closePath();
        ctx.setFillStyle('#222');
        ctx.fill();
        ctx.restore();
      }
    }
  });
  
  
  if (jp === 0) {
    ctx.beginPath();
    ctx.moveTo(-21 + offsetX, -26); ctx.lineTo(-9 + offsetX, -26);
    ctx.moveTo(9 + offsetX, rightBrowY); ctx.lineTo(21 + offsetX, rightBrowY);
    ctx.setStrokeStyle('#444');
    ctx.setLineWidth(2);
    ctx.stroke();
  }
  
  
  if (jp === 1) {
    ctx.beginPath();
    ctx.arc(-15 + offsetX, -26, 8, Math.PI*1.15, Math.PI*1.85, false);
    ctx.setStrokeStyle('#444');
    ctx.setLineWidth(2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(15 + offsetX, rightBrowY + 2, 8, Math.PI*1.15, Math.PI*1.85, false);
    ctx.setStrokeStyle('#444');
    ctx.setLineWidth(2);
    ctx.stroke();
  }
  
  
  ctx.beginPath();
  ctx.arc(offsetX, 15, 10, 0, Math.PI);
  ctx.setStrokeStyle('#444');
  ctx.setLineWidth(2);
  ctx.stroke();
  
  ctx.setStrokeStyle('#888');
  ctx.setLineWidth(2);
  
  let rightArmAngle = 0;
  if (action === 'wave') {
    const waveAngles = [240, 260, 280, 300, 280, 260, 240];
    rightArmAngle = waveAngles[frame % 7] * Math.PI / 180;
  }
  
  let handFootOffset = 0;
  if (action === 'dance') {
    const handFootFrames = [-4, -2, -1, 0, 1, 2, 4, 0];
    handFootOffset = handFootFrames[frame % 8];
  }
  
  if (action === 'walk') {
    
    ctx.save();
    ctx.beginPath();
    ctx.translate(-30, 10);
    ctx.rotate(-walkArmAngle);
    ctx.moveTo(0, 0); ctx.lineTo(-20, 20);
    ctx.stroke();
    ctx.restore();
    
    ctx.save();
    ctx.beginPath();
    ctx.translate(30, 10);
    ctx.rotate(rightArmAngle);
    ctx.moveTo(0, 0); ctx.lineTo(20, 20);
    ctx.stroke();
    ctx.restore();
    
    ctx.save();
    ctx.beginPath();
    ctx.translate(-15, 40);
    ctx.rotate(leftFootAngle);
    ctx.moveTo(0, 0);
    ctx.lineTo(-5, 25 + walkFootY);
    ctx.stroke();
    ctx.restore();
    
    ctx.save();
    ctx.beginPath();
    ctx.translate(15, 40);
    ctx.rotate(rightFootAngle);
    ctx.moveTo(0, 0);
    ctx.lineTo(5, 25 - walkFootY);
    ctx.stroke();
    ctx.restore();
  } else {
    
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(-30, 10 + handFootOffset); ctx.lineTo(-50, 30 + handFootOffset); ctx.stroke();
    ctx.restore();
    
    ctx.save();
    ctx.beginPath();
    ctx.translate(30, 10 + handFootOffset);
    ctx.rotate(rightArmAngle);
    ctx.moveTo(0, 0); ctx.lineTo(20, 20);
    ctx.stroke();
    ctx.restore();
    
    ctx.beginPath(); ctx.moveTo(-15, 40 + handFootOffset); ctx.lineTo(-20, 65 + handFootOffset); ctx.stroke();
    
    ctx.beginPath(); ctx.moveTo(15, 40 + handFootOffset); ctx.lineTo(20, 65 + handFootOffset); ctx.stroke();
  }
  ctx.restore();
}

module.exports = {
  drawMbtiAvatarOnCtx
}; 