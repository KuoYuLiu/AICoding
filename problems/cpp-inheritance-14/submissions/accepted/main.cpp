#include <iostream>
#include <iomanip>
#include <string>
#include <cmath>
#include <algorithm>
#include <vector>
#include <map>
#include <list>
#include <sstream>
#include <memory>
using namespace std;

class Node {
public:
    string name;

    Node(string n) : name(n) {}
    virtual ~Node() {}
    virtual long long size() const = 0;
    virtual int fileCount() const = 0;
};

class File : public Node {
    long long bytes;
public:
    File(string n, long long b) : Node(n), bytes(b) {}
    long long size() const override { return bytes; }
    int fileCount() const override { return 1; }
};

class Folder : public Node {
    vector<Node*> children;
public:
    Folder(string n) : Node(n) {}

    void add(Node* child) {
        children.push_back(child);
    }

    long long size() const override {
        long long total = 0;
        for (Node* c : children) total += c->size();
        return total;
    }

    int fileCount() const override {
        int total = 0;
        for (Node* c : children) total += c->fileCount();
        return total;
    }
};

int main() {
    map<string, Node*> all;
    map<string, Folder*> folders;
    Folder* root = new Folder("root");
    all["root"] = root;
    folders["root"] = root;
    int n;
    cin >> n;
    for (int i = 0; i < n; i++) {
        string kind, name;
        cin >> kind >> name;
        if (kind == "dir") {
            string parent;
            cin >> parent;
            Folder* d = new Folder(name);
            folders[parent]->add(d);
            all[name] = d;
            folders[name] = d;
        } else {
            long long size;
            string parent;
            cin >> size >> parent;
            File* f = new File(name, size);
            folders[parent]->add(f);
            all[name] = f;
        }
    }
    int m;
    cin >> m;
    for (int i = 0; i < m; i++) {
        string name;
        cin >> name;
        Node* node = all[name];
        cout << name << " " << node->size() << " " << node->fileCount() << "\n";
    }
    for (auto& p : all) delete p.second;
    return 0;
}
