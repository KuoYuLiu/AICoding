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

string readBytes(const string &name) {
    ifstream in(name, ios::binary);
    return string(istreambuf_iterator<char>(in), istreambuf_iterator<char>());
}

string xorWith(string data, const string &key) {
    for (size_t i = 0; i < data.size(); i++) data[i] ^= key[i % key.size()];
    return data;
}

int main() {
    string key, line;
    int n;
    cin >> key >> n;
    cin.ignore();
    {
        ofstream out("plain.txt", ios::binary);
        for (int i = 0; i < n; i++) {
            getline(cin, line);
            out << line << "\n";
        }
    }
    string plain = readBytes("plain.txt");
    {
        ofstream out("backup.bin", ios::binary);
        string enc = xorWith(plain, key);
        out.write(enc.data(), enc.size());
    }
    string backup = readBytes("backup.bin");
    string dec = xorWith(backup, key);
    cout << dec << backup.size() << "\n" << (dec == plain ? "match" : "mismatch") << "\n";
    return 0;
}
