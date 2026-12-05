#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n, prev, x, cur = 1, best = 1;
    cin >> n >> prev;
    for (int i = 1; i < n; i++) {
        cin >> x;
        cur = x > prev ? cur + 1 : 1;
        if (cur > best) best = cur;
        prev = x;
    }
    cout << best << "\n";
    return 0;
}
