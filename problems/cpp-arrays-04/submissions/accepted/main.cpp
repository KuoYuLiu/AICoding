#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int t[7];
    for (int i = 0; i < 7; i++) cin >> t[i];
    int hi = 0, lo = 0;
    for (int i = 1; i < 7; i++) {
        if (t[i] > t[hi]) hi = i;
        if (t[i] < t[lo]) lo = i;
    }
    cout << hi + 1 << " " << t[hi] - t[lo] << "\n";
    return 0;
}
