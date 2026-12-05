#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

int indexOf(const vector<int> &a, int v) {
    for (size_t i = 0; i < a.size(); i++)
        if (a[i] == v) return i;
    return -1;
}

void reverseAll(vector<int> &a) {
    for (int i = 0, j = a.size() - 1; i < j; i++, j--) swap(a[i], a[j]);
}

int countIf(const vector<int> &a, int lo, int hi) {
    int c = 0;
    for (int x : a)
        if (x >= lo && x <= hi) c++;
    return c;
}

int main() {
    int n, v, lo, hi;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    cin >> v >> lo >> hi;
    cout << indexOf(a, v) << "\n";
    reverseAll(a);
    for (int i = 0; i < n; i++) cout << a[i] << (i + 1 < n ? " " : "\n");
    cout << countIf(a, lo, hi) << "\n";
    return 0;
}
