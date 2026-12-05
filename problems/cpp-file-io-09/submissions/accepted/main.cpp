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
    cin >> n;
    {
        ofstream out("data.bin", ios::binary);
        for (int i = 0; i < n; i++) {
            int x;
            cin >> x;
            out.write(reinterpret_cast<const char *>(&x), sizeof x);
        }
    }
    ifstream in("data.bin", ios::binary | ios::ate);
    long long size = in.tellg();
    in.seekg(0);
    int x, best = 0;
    for (int i = 0; i < n; i++) {
        in.read(reinterpret_cast<char *>(&x), sizeof x);
        if (i == 0 || x > best) best = x;
    }
    cout << size << "\n" << best << "\n";
    return 0;
}
