#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <sstream>
using namespace std;

int sum(const vector<int> &a) {
    int s = 0;
    for (int x : a) s += x;
    return s;
}

double average(const vector<int> &a) {
    return (double)sum(a) / a.size();
}

int main() {
    int n;
    cin >> n;
    vector<int> a(n);
    for (int &x : a) cin >> x;
    cout << sum(a) << " " << fixed << setprecision(2) << average(a) << "\n";
    return 0;
}
