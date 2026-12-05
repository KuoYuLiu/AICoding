#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <fstream>
#include <sstream>
#include <map>
#include <cctype>
using namespace std;

int main() {
    int n;
    long long x, sum = 0;
    cin >> n;
    ofstream out("nums.txt");
    for (int i = 0; i < n; i++) {
        cin >> x;
        out << x << "\n";
    }
    out.close();
    ifstream in("nums.txt");
    while (in >> x) sum += x;
    cout << sum << "\n";
    return 0;
}
