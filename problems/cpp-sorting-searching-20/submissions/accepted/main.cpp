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
    vector<int> tails;
    for (int x : a) {
        int lo = 0, hi = tails.size();
        while (lo < hi) {
            int mid = (lo + hi) / 2;
            if (tails[mid] >= x) hi = mid;
            else lo = mid + 1;
        }
        if (lo == (int)tails.size()) tails.push_back(x);
        else tails[lo] = x;
    }
    cout << tails.size() << "\n";
    return 0;
}
