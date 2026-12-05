#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

int total = 0;

void hit(int kind) {
    static int combo = 0;
    if (kind == 3) {
        total = total >= 30 ? total - 30 : 0;
        combo = 0;
        return;
    }
    total += kind == 1 ? 10 : 50;
    if (++combo == 3) {
        total += 100;
        combo = 0;
    }
}

int main() {
    int n, k;
    cin >> n;
    for (int i = 0; i < n; i++) {
        cin >> k;
        hit(k);
    }
    cout << total << "\n";
    return 0;
}
