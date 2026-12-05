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
    long long sum = 0;
    for (int i = 0; i < n; i++) {
        cin >> a[i];
        sum += a[i];
    }
    bool first = true;
    for (int i = 0; i < n; i++) {
        if ((long long)a[i] * n > sum) {
            cout << (first ? "" : " ") << a[i];
            first = false;
        }
    }
    cout << (first ? "none\n" : "\n");
    return 0;
}
