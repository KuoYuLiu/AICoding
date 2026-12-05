#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int cur = 1, x, total = 0, moved = 0;
    while (cin >> x && x != 0) {
        if (x == cur) continue;
        int d = abs(x - cur);
        moved += d;
        total += d * 2 + 5;
        cur = x;
    }
    cout << total << " " << moved << "\n";
    return 0;
}
