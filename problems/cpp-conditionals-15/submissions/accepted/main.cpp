#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int c50, c10, c5, c1;
    cin >> c50 >> c10 >> c5 >> c1;
    int total = c50 * 50 + c10 * 10 + c5 * 5 + c1;
    if (total < 25) {
        cout << "need " << 25 - total << "\n";
    } else {
        int ch = total - 25;
        cout << "change " << ch << "\n" << ch / 10 << " " << ch % 10 / 5 << " " << ch % 5 << "\n";
    }
    return 0;
}
