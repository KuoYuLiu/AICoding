#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
using namespace std;

void printAll(const vector<int> &a) {
    for (size_t i = 0; i < a.size(); i++) cout << (i ? " " : "") << a[i];
    cout << "\n";
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    for (int r = 0; r < n - 1; r++)
        for (int i = 0; i + 1 < n - r; i++)
            if (a[i] > a[i + 1]) swap(a[i], a[i + 1]);
    printAll(a);
    return 0;
}
