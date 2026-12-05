#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int a, b;
    cin >> a >> b;
    bool any = false;
    for (int x = max(a, 2); x <= b; x++) {
        bool prime = true;
        for (int d = 2; d * d <= x; d++)
            if (x % d == 0) {
                prime = false;
                break;
            }
        if (prime) {
            cout << (any ? " " : "") << x;
            any = true;
        }
    }
    cout << (any ? "\n" : "none\n");
    return 0;
}
