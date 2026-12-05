#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
using namespace std;

int main() {
    int a[4], b[4];
    for (int &x : a) cin >> x;
    for (int &x : b) cin >> x;
    bool overlap = a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
    cout << (overlap ? "overlap" : "separate") << "\n";
    return 0;
}
