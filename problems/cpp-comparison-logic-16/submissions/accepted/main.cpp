#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    long long cx, cy, r;
    int q;
    cin >> cx >> cy >> r >> q;
    while (q--) {
        long long x, y;
        cin >> x >> y;
        long long d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
        cout << (d < r * r ? "inside" : d == r * r ? "on" : "outside") << "\n";
    }
    return 0;
}
