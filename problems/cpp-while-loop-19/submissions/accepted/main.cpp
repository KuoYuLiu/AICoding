#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int a, b, c;
    cin >> a >> b >> c;
    int x = 0, y = 0, steps = 0;
    while (x != c && y != c && steps < 1000) {
        if (x == 0) x = a;
        else if (y == b) y = 0;
        else {
            int t = min(x, b - y);
            x -= t;
            y += t;
        }
        steps++;
    }
    cout << (x == c || y == c ? steps : -1) << "\n";
    return 0;
}
