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
    int q, x;
    cin >> q;
    while (q--) {
        cin >> x;
        int lo = 0, hi = n - 1, steps = 0;
        bool found = false;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            steps++;
            if (a[mid] == x) {
                found = true;
                break;
            }
            if (a[mid] < x) lo = mid + 1;
            else hi = mid - 1;
        }
        cout << (found ? "yes" : "no") << " " << steps << "\n";
    }
    return 0;
}
