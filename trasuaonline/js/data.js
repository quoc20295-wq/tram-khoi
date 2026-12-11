// 1. Dữ liệu 35 món thuộc 4 nhóm: Trà sữa (h1-h10), Trà trái cây (h11-h20), Matcha (h21-h30), Kem (h31-h35)
const MENU_ITEMS = [
  // Trà sữa (h1 - h10)
  { id: 1, image: "images/h1.jpg", name: "Trà Sữa Trân Châu Trạm Khói", cat: "Trà sữa", price: 32000, tags: ["Best Seller"], desc: "Hồng trà ủ đậm hòa quyện sữa tươi béo nhẹ cùng trân châu đường đen dẻo mềm." },
  { id: 2, image: "images/h2.jpg", name: "Trà Sữa Ô Long Nướng Kem Cheese", cat: "Trà sữa", price: 38000, tags: ["Best Seller"], desc: "Ô long rang thơm hậu vị ngọt thanh phủ lớp kem phô mai mặn béo." },
  { id: 3, image: "images/h3.jpg", name: "Trà Sữa Bá Tước Thạch Đào", cat: "Trà sữa", price: 35000, tags: ["Ít Ngọt"], desc: "Hương cam bergamot thanh lịch kết hợp thạch đào giòn tự nhiên." },
  { id: 4, image: "images/h4.jpg", name: "Trà Sữa Thái Xanh Pudding Trứng", cat: "Trà sữa", price: 34000, tags: [], desc: "Trà Thái xanh thơm dịu đi kèm pudding trứng mềm mịn tan ngay đầu lưỡi." },
  { id: 5, image: "images/h5.jpg", name: "Trà Sữa Khoai Môn Nghiền Tươi", cat: "Trà sữa", price: 39000, tags: ["Món Mới"], desc: "Khoai môn sáp dẻo nghiền tay kết hợp nền trà sữa lài thanh mát." },
  { id: 6, image: "images/h6.jpg", name: "Trà Sữa Gạo Rang Hàn Quốc", cat: "Trà sữa", price: 35000, tags: ["Ít Ngọt"], desc: "Hương gạo rang ấm áp, vị ngọt dịu nhẹ không gây ngấy." },
  { id: 7, image: "images/h7.jpg", name: "Trà Sữa Socola Bạc Hà", cat: "Trà sữa", price: 36000, tags: [], desc: "Cacao nguyên chất quyện cùng lá bạc hà tươi mát lạnh sảng khoái." },
  { id: 8, image: "images/h8.jpg", name: "Trà Sữa Hạt Sen Hạnh Nhân", cat: "Trà sữa", price: 39000, tags: ["Ít Ngọt"], desc: "Hạt sen bùi bùi ninh mềm kết hợp sữa hạnh nhân thơm nhẹ." },
  { id: 9, image: "images/h9.jpg", name: "Trà Sữa Caramel Muối Biển", cat: "Trà sữa", price: 37000, tags: ["Best Seller"], desc: "Sốt caramel nấu thủ công điểm xuyết muối biển cân bằng vị ngọt." },
  { id: 10, image: "images/h10.jpg", name: "Trà Sữa Lài Trân Châu Trắng", cat: "Trà sữa", price: 33000, tags: ["Ít Ngọt"], desc: "Trà hoa nhài ướp hương tự nhiên dùng kèm trân châu trắng giòn sần sật." },

  // Trà trái cây (h11 - h20)
  { id: 11, image: "images/h11.jpg", name: "Trà Đào Cam Sả Tươi", cat: "Trà trái cây", price: 35000, tags: ["Best Seller"], desc: "Hồng trà thanh mát ngâm cùng đào miếng giòn, cam vàng và sả tươi đập dập." },
  { id: 12, image: "images/h12.jpg", name: "Trà Vải Hoa Hồng", cat: "Trà trái cây", price: 36000, tags: ["Best Seller"], desc: "Vải thiều mọng nước kết hợp hương hoa hồng dịu nhẹ giải nhiệt tức thì." },
  { id: 13, image: "images/h13.jpg", name: "Trà Mãng Cầu Xiêm Tươi", cat: "Trà trái cây", price: 39000, tags: ["Món Mới"], desc: "Thịt mãng cầu tươi dầm tay chua ngọt hài hòa trên nền trà lài." },
  { id: 14, image: "images/h14.jpg", name: "Trà Ổi Hồng Chanh Dây", cat: "Trà trái cây", price: 35000, tags: ["Ít Ngọt"], desc: "Ổi hồng ruột đỏ thơm lừng pha cùng chanh dây chua thanh kích thích vị giác." },
  { id: 15, image: "images/h15.jpg", name: "Trà Dâu Tằm Đá Tuyết", cat: "Trà trái cây", price: 37000, tags: ["Món Mới"], desc: "Mứt dâu tằm Đà Lạt nấu thủ công kết hợp lục trà ướp lạnh." },
  { id: 16, image: "images/h16.jpg", name: "Trà Chanh Giã Tay Quảng Đông", cat: "Trà trái cây", price: 29000, tags: ["Best Seller", "Ít Ngọt"], desc: "Chanh vàng thơm tinh dầu vỏ giã tay trực tiếp cùng trà xanh hoa nhài." },
  { id: 17, image: "images/h17.jpg", name: "Trà Dứa Nhiệt Đới Hạt Chia", cat: "Trà trái cây", price: 34000, tags: ["Ít Ngọt"], desc: "Dứa mật chín vàng ướp đường phèn bổ sung hạt chia thanh mát." },
  { id: 18, image: "images/h18.jpg", name: "Trà Cam Vàng Xí Muội", cat: "Trà trái cây", price: 34000, tags: [], desc: "Nước cam tươi vắt kết hợp xí muội mặn ngọt giúp tỉnh táo tức thì." },
  { id: 19, image: "images/h19.jpg", name: "Trà Tắc Mật Ong Nha Đam", cat: "Trà trái cây", price: 30000, tags: ["Ít Ngọt"], desc: "Mật ong rừng nguyên chất, tắc tươi và thạch nha đam giòn mát." },
  { id: 20, image: "images/h20.jpg", name: "Trà Kiwi Táo Xanh", cat: "Trà trái cây", price: 38000, tags: [], desc: "Kiwi xanh tươi cắt lát hòa quyện nước ép táo xanh thanh khiết." },

  // Matcha (h21 - h30)
  { id: 21, image: "images/h21.jpg", name: "Kem Tươi Matcha Đá Xay", cat: "Matcha", price: 38000, tags: ["Best Seller"], desc: "Bột matcha Uji Nhật Bản xay mịn cùng sữa tươi và lớp kem tươi béo nhẹ." },
  { id: 22, image: "images/h22.jpg", name: "Matcha Latte Nguyên Bản", cat: "Matcha", price: 36000, tags: ["Best Seller", "Ít Ngọt"], desc: "Matcha đánh tay chuẩn vị umami kết hợp sữa tươi thanh trùng." },
  { id: 23, image: "images/h23.jpg", name: "Matcha Kem Cheese Mặn", cat: "Matcha", price: 41000, tags: ["Best Seller"], desc: "Vị chát nhẹ đặc trưng của trà xanh Nhật cân bằng hoàn hảo với kem cheese." },
  { id: 24, image: "images/h24.jpg", name: "Matcha Sữa Yến Mạch", cat: "Matcha", price: 42000, tags: ["Món Mới", "Ít Ngọt"], desc: "Lựa chọn lành mạnh từ sữa yến mạch thực vật và matcha thượng hạng." },
  { id: 25, image: "images/h25.jpg", name: "Matcha Đậu Đỏ Nhật Bản", cat: "Matcha", price: 39000, tags: [], desc: "Đậu đỏ hầm mềm ngọt dịu dưới lớp matcha sữa tươi mát lạnh." },
  { id: 26, image: "images/h26.jpg", name: "Matcha Dâu Tây Tươi", cat: "Matcha", price: 42000, tags: ["Món Mới"], desc: "Ba tầng màu sắc bắt mắt từ mứt dâu tươi, sữa tươi và lớp matcha đậm vị." },
  { id: 27, image: "images/h27.jpg", name: "Matcha Dừa Non Bến Tre", cat: "Matcha", price: 40000, tags: [], desc: "Nước cốt dừa non thơm béo hòa quyện cùng bột trà xanh nguyên chất." },
  { id: 28, image: "images/h28.jpg", name: "Matcha Espresso Fusion", cat: "Matcha", price: 43000, tags: ["Ít Ngọt"], desc: "Sự kết hợp độc đáo giữa shot cà phê espresso đậm đà và matcha sữa." },
  { id: 29, image: "images/h29.jpg", name: "Matcha Socola Trắng", cat: "Matcha", price: 39000, tags: [], desc: "Socola trắng ngọt dịu làm mềm vị trà xanh phù hợp cho người mới uống." },
  { id: 30, image: "images/h30.jpg", name: "Matcha Bạc Hà Đá Tuyết", cat: "Matcha", price: 38000, tags: [], desc: "Hương bạc hà the mát nâng tầm hậu vị thanh khiết của trà xanh." },

  // Kem (h31 - h35)
  { id: 31, image: "images/h31.jpg", name: "Kem Vani Xoài Dẻo", cat: "Kem", price: 29000, tags: ["Best Seller"], desc: "Kem vani tươi mịn màng phủ sốt xoài cát chín vàng và xoài tươi cắt hạt lựu." },
  { id: 32, image: "images/h32.jpg", name: "Kem Socola Bỉ Hạnh Nhân", cat: "Kem", price: 32000, tags: ["Best Seller"], desc: "Kem socola đen đậm vị rắc hạnh nhân rang giòn thơm bùi." },
  { id: 33, image: "images/h33.jpg", name: "Kem Matcha Trân Châu Đường Đen", cat: "Kem", price: 33000, tags: ["Món Mới"], desc: "Kem trà xanh mát lạnh ăn kèm trân châu đường đen ấm nóng tương phản thú vị." },
  { id: 34, image: "images/h34.jpg", name: "Kem Dâu Tây Sữa Chua", cat: "Kem", price: 30000, tags: ["Ít Ngọt"], desc: "Vị chua thanh của sữa chua Hy Lạp quyện cùng dâu tây tươi ngọt dịu." },
  { id: 35, image: "images/h35.jpg", name: "Kem Cà Phê Affogato Trạm Khói", cat: "Kem", price: 34000, tags: [], desc: "Viên kem vani lạnh tan chảy dưới dòng espresso nóng hổi thơm lừng." }
];

// 2. Kho 6 mã ưu đãi & combo (áp dụng tối đa 1 mã/đơn, không cộng dồn)
const PROMO_CODES = {
  KHOI3K: { code: "KHOI3K", title: "Giảm 3.000đ cho 1 ly bất kỳ", desc: "Áp dụng cho mọi đơn hàng từ 1 ly đồ uống trở lên.", type: "fixed", value: 3000, minQty: 1, minSubtotal: 0 },
  COMBO2: { code: "COMBO2", title: "Combo Đôi Bạn Thân — Giảm 12.000đ", desc: "Giảm ngay 12.000đ khi đặt từ 2 ly đồ uống bất kỳ.", type: "fixed", value: 12000, minQty: 2, minSubtotal: 0 },
  TRAMKHOI20: { code: "TRAMKHOI20", title: "Combo Nhóm Trạm Khói — Giảm 20%", desc: "Giảm 20% tổng giá trị đơn khi đặt từ 5 ly trở lên.", type: "percent", value: 20, minQty: 5, minSubtotal: 0 },
  KHOI15: { code: "KHOI15", title: "Ưu đãi khách quen — Giảm 15%", desc: "Giảm 15% tổng đơn hàng đồ uống thủ công.", type: "percent", value: 15, minQty: 1, minSubtotal: 0 },
  KHOI10K: { code: "KHOI10K", title: "Giảm trực tiếp 10.000đ", desc: "Áp dụng cho đơn tạm tính từ 50.000đ trở lên.", type: "fixed", value: 10000, minQty: 1, minSubtotal: 50000 },
  FREESHIP: { code: "FREESHIP", title: "Miễn phí giao tận nơi (15.000đ)", desc: "Hỗ trợ 100% phí vận chuyển cho đơn giao tận nơi.", type: "freeship", value: 15000, minQty: 1, minSubtotal: 0 }
};

// 3. Thông tin mã thanh toán Ngân hàng (VietQR động theo số tiền & mã đơn) và MoMo
const PAYMENT_ACCOUNTS = {
  "Chuyển khoản VietQR": {
    label: "Ngân hàng (VietQR)",
    bankName: "VietComBank",
    bankBin: "970436",
    accountNumber: "9766994564",
    accountHolder: "TRAN VAN TRUNG QUOC",
    notePrefix: "TRAMKHOI",
    template: "qr_only"
  },
  "Ví MoMo": {
    label: "Ví MoMo",
    bankName: "Ví điện tử MoMo",
    accountNumber: "0766994564",
    accountHolder: "TRAN VAN TRUNG QUOC",
    notePrefix: "MOMO TRAMKHOI",
    qrImage: "images/MOMO.jpg"
  }
};

// 4. Cấu hình gửi đơn sang Google Apps Script Web App
const GOOGLE_SHEET_CONFIG = {
  webAppUrl: "https://script.google.com/macros/s/AKfycbzwZ1dcGPFD8OeU3HJcVIpJKKk93bS2-d1It7-D9caVpKr-zBurkuStXtpuJCLUZ3TB/exec"
};