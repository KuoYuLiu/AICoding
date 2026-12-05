#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <vector>
using namespace std;

int main() {
    int n, k;
    cin >> n >> k;
    vector<bool> out(n + 1, false);
    int left = n, pos = 0, count = 0;
    bool first = true;
    while (left > 0) {
        pos = pos % n + 1;
        if (out[pos]) continue;
        if (++count == k) {
            out[pos] = true;
            cout << (first ? "" : " ") << pos;
            first = false;
            left--;
            count = 0;
        }
    }
    cout << "\n";
    return 0;
}
