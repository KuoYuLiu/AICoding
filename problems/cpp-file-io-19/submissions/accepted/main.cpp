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
    int n, q;
    cin >> n >> q;
    {
        ofstream out("squares.txt");
        for (long long i = 1; i <= n; i++) out << i * i << "\n";
    }
    while (q--) {
        long long p, s;
        cin >> p >> s;
        ifstream in("squares.txt");
        string line, out;
        long long no = 0;
        while (getline(in, line)) {
            no++;
            if (no > (p - 1) * s && no <= p * s) out += (out.empty() ? "" : " ") + line;
        }
        cout << (out.empty() ? "empty" : out) << "\n";
    }
    return 0;
}
