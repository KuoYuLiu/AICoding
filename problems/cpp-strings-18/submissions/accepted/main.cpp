#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
#include <cctype>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<string> w(n);
    for (auto &x : w) cin >> x;
    sort(w.begin(), w.end());
    for (auto &x : w) cout << x << "\n";
    return 0;
}
