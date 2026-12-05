#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int y1, m1, d1, y2, m2, d2;
    cin >> y1 >> m1 >> d1 >> y2 >> m2 >> d2;
    bool before = y1 < y2 || (y1 == y2 && (m1 < m2 || (m1 == m2 && d1 < d2)));
    bool same = y1 == y2 && m1 == m2 && d1 == d2;
    cout << (same ? "same" : before ? "before" : "after") << "\n";
    return 0;
}
