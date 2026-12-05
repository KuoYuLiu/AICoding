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
    int bi = 0, bj = 1;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++)
            if (abs(a[i] - a[j]) < abs(a[bi] - a[bj])) {
                bi = i;
                bj = j;
            }
    cout << min(a[bi], a[bj]) << " " << max(a[bi], a[bj]) << "\n";
    return 0;
}
