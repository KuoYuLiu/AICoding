#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <cctype>
using namespace std;

int main() {
    int lo, hi;
    cin >> lo >> hi;
    cout << lo + (hi - lo) / 2 << "\n";
    return 0;
}
