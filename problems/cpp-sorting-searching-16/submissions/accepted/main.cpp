#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    sort(a.begin(), a.end());
    string out;
    for (int i = 1; i < n; i++)
        if (a[i] == a[i - 1] && (i == 1 || a[i - 1] != a[i - 2])) out += (out.empty() ? "" : " ") + to_string(a[i]);
    cout << (out.empty() ? "none" : out) << "\n";
    return 0;
}
