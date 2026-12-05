#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

long long cross(long long ax, long long ay, long long bx, long long by, long long cx, long long cy) {
    return (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
}

bool onSeg(long long ax, long long ay, long long bx, long long by, long long px, long long py) {
    return min(ax, bx) <= px && px <= max(ax, bx) && min(ay, by) <= py && py <= max(ay, by);
}

int main() {
    int q;
    cin >> q;
    while (q--) {
        long long x1, y1, x2, y2, x3, y3, x4, y4;
        cin >> x1 >> y1 >> x2 >> y2 >> x3 >> y3 >> x4 >> y4;
        long long d1 = cross(x3, y3, x4, y4, x1, y1), d2 = cross(x3, y3, x4, y4, x2, y2);
        long long d3 = cross(x1, y1, x2, y2, x3, y3), d4 = cross(x1, y1, x2, y2, x4, y4);
        bool hit = ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
        hit = hit || (d1 == 0 && onSeg(x3, y3, x4, y4, x1, y1)) || (d2 == 0 && onSeg(x3, y3, x4, y4, x2, y2))
                  || (d3 == 0 && onSeg(x1, y1, x2, y2, x3, y3)) || (d4 == 0 && onSeg(x1, y1, x2, y2, x4, y4));
        cout << (hit ? "yes" : "no") << "\n";
    }
    return 0;
}
