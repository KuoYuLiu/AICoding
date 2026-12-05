#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int q;
    cin >> q;
    while (q--) {
        long long x;
        cin >> x;
        int steps = 0;
        while (x != 1 && x != 4) {
            long long s = 0;
            while (x > 0) {
                s += (x % 10) * (x % 10);
                x /= 10;
            }
            x = s;
            steps++;
        }
        cout << (x == 1 ? "happy " : "unhappy ") << steps << "\n";
    }
    return 0;
}
