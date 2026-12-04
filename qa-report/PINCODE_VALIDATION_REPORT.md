# Maharashtra delivery
Compared the 1,600 unique codes in store/data/maharashtra-pins.txt against all 165,627 rows in the pinned All India Pincode Directory CSV. Filtering its state field for Maharashtra returned exactly the same set. Zero missing and zero extra codes. This establishes parity with that snapshot. Postal changes after the snapshot require a directory refresh.
 
Source: [pinned CSV blob](https://api.github.com/repos/sathishkvn1/AllIndiaPincodeDirectory/git/blobs/f43caba2db140a3983f5b239b00ce58fb05a0622). The repository identifies it as a mirror of Department of Posts data. Independent current India Post reconciliation remains open.

Mumbai, Pune, Ratnagiri, Sindhudurg, Kolhapur, Nashik and Nagpur samples passed. Bengaluru and Delhi returned unavailable, as did an unlisted six-digit value. Empty, alphabetic, short and long inputs returned invalid. Whitespace and Marathi digits were accepted. Checkout now validates against the same directory before an order is committed. The browser journey verified rejection followed by successful checkout with a Maharashtra PIN. A successful estimator lookup is retained in session storage for checkout.
