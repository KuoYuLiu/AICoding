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

void save(const string &name, const vector<long long> &v) {
    ofstream out("save.txt");
    out << name;
    for (long long x : v) out << " " << x;
    out << "\n";
}

int main() {
    string name;
    vector<long long> v(5);
    cin >> name;
    for (auto &x : v) cin >> x;
    save(name, v);
    long long a, b, i, c;
    cin >> a >> b >> i >> c;
    {
        ifstream in("save.txt");
        in >> name;
        for (auto &x : v) in >> x;
    }
    v[0] += a;
    v[1] = max(0LL, v[1] + b);
    v[1 + i] += c;
    save(name, v);
    ifstream in("save.txt");
    string line;
    getline(in, line);
    cout << line << "\n";
    return 0;
}
