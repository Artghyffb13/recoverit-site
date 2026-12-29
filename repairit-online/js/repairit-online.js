let vm = new Vue({
    el: '#app',
    data() {
        return {
            apiUrl: 'https://repairit-api.wondershare.com',
            // apiUrl: 'http://rtapi.wondershare.com/api',
            // apiUrl: 'http://repairit-api.wondershare.cn',
            client: '',
            appKey: '84b92373be219c944ca5163621bd1b37',
            token: '84b92373be219c944ca5163621bd1b37',
            step: 1,
            retry: 0,
            retryLimit: 3,
            noProgressRetry: 0,
            noProgressRetryLimit: 5,
            getProgressTimes: 0,
            uploadNumKey: '',
            uploadStartTime: 0,
            uploadEndTime: 0,
            repairStartTime: 0,
            repairEndTime: 0,

            showError: false,
            errorMsg: '',
            actions: {
                isAbort: [],
                isUpload: [],
                isRepair: [],
            },

            uploadUrl: '',
            file: '',
            filename: '',
            originalFilename: "",
            size: 0,
            sizeFormat: 0,
            duration: '',
            srcOssPath: '',

            repairInterval: null,
            percent: 0,

            repairSize: 0,
            repairSizeFormat: 0,
            repairDuration: 0,
            picture: '',
            shortVideo: '',
            fullVideo: '',
            resolution: '',
            fileExt: '',
            desOssPath: '',

            accessKeyId: '',
            accessKeySecret: '',
            stsToken: '',
            endpoint: '',
            bucket: ''
        };
    },
    methods: {
        getAct: function (act, srcOssPath) {
            if (this.actions[act].indexOf(srcOssPath) === -1) {
                return false;
            }
            return true;
        },
        setAct: function (act, srcOssPath) {
            if (this.actions[act].indexOf(srcOssPath) > -1) {
                return;
            }
            this.actions[act].push(srcOssPath)
        },
        delAct: function (act, srcOssPath) {
            let pos = this.actions[act].indexOf(srcOssPath);
            if (pos === -1) {
                return;
            }
            delete this.actions[act][pos];
        },
        setCookie: function (name, value, iDay) {
            if (iDay) {
                let oDate = new Date();
                oDate.setDate(oDate.getDate() + iDay);
                document.cookie = name + '=' + value + ';expires=' + oDate;
            } else {
                document.cookie = name + '=' + value + ';';
            }
        },
        getCookie: function (name) {
            let arr = document.cookie.split("; ");
            for (let i = 0; i < arr.length; i++) {
                let arr2 = arr[i].split("=");
                if (arr2[0] === name) {
                    return arr2[1]
                }
            }
            return null;
        },
        removeCookie: function (name) {
            this.setCookie(name, 1, -1);
        },
        initClient: function () {
            this.client = (new Date().getTime()).toString();
        },
        closeError: function () {
            this.errorMsg = '';
            this.showError = false
        },
        makeError: function (msg) {
            this.errorMsg = msg;
            this.showError = true;
        },
        reset: function () {
            window.clearInterval(this.repairInterval);
            this.initClient();
            this.showError = false;
            this.errorMsg = '';
            this.uploadStartTime = 0;
            this.uploadEndTime = 0;
            this.repairStartTime = 0;
            this.repairEndTime = 0;

            this.$refs.file.value = '';

            this.uploadUrl = '';
            this.file = '';
            this.filename = '';
            this.srcOssPath = '';

            this.repairInterval = null;
            this.percent = 0;

            this.size = 0;
            this.sizeFormat = 0;
            this.repairSize = 0;
            this.repairSizeFormat = 0;
            this.repairDuration = 0;
            this.picture = '';
            this.shortVideo = '';
            this.fullVideo = '';
            this.resolution = '';
            this.duration = '';
            this.fileExt = '';
            this.desOssPath = '';
            this.step = 1;
            return true;
        },
        getDate: function () {
            let myDate = new Date(),
                year = myDate.getFullYear().toString(),
                month = myDate.getMonth() + 1,
                date = myDate.getDate();
            month = month < 10 ? '0' + month.toString() : month.toString();
            date = date < 10 ? '0' + date.toString() : date.toString();
            return year + '-' + month + '-' + date;
        },
        cancelUpload: function () {
            gtag('event', 'Upload_Status', {
                'event_category': 'UploadVideo',
                'event_label': 'Upload_Canceled'
            });
            this.reset();
        },
        cancelRepair: function () {
            gtag('event', 'Repair_Status', {
                'event_category': 'RepairVideo',
                'event_label': 'Repair_Canceled'
            });
            this.reset();
            this.operateVideoInfo(1);
        },
        fixAnother: function () {
            gtag('event', 'Click_fixAnother', {
                'event_category': 'RepairVideo'
            });
            this.reset();
        },
        clickUpload: function () {
            this.errorMsg = '';
            this.showError = false;
            gtag('event', 'Click_Add', {
                'event_category': 'AddVideo'
            });
        },
        upload: function () {
            let _self = this;
            $.ajax({
                type: 'POST',
                url: _self.apiUrl + '/apis/vrs/v1/get_sts_credentials',
                cache: false,
                timeout: 3000,
                dataType: "json",
                data: JSON.stringify({
                    "client": _self.client,
                    "app-key": _self.appKey,
                    "token": _self.token
                }),
                beforeSend: function () {
                    _self.step = 2;
                    if (!_self.checkFile()) {
                        gtag('event', 'Add_Status', {
                            'event_category': 'AddVideo',
                            'event_label': 'Add_Failed'
                        });
                        _self.step = 1;
                        return false;
                    }
                    gtag('event', 'Add_Status', {
                        'event_category': 'AddVideo',
                        'event_label': 'Add_Success',
                    });
                    return true;
                },
                success: function (response) {
                    if (parseInt(response.ret) !== 0) {
                        gtag('event', 'Upload_Status', {
                            'event_category': 'UploadVideo',
                            'event_label': 'Upload_Failed'
                        });
                        _self.makeError('Falha ao fazer o upload! Você pode baixar <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> para reparar seu vídeo.');
                    } else {
                        _self.accessKeyId = response.sts_credentials.AccessKeyId;
                        _self.accessKeySecret = response.sts_credentials.AccessKeySecret;
                        _self.stsToken = response.sts_credentials.SessionToken;
                        _self.endpoint = response.sts_credentials.Endpoint;
                        _self.bucket = response.sts_credentials.BucketName;
                    }
                },
                error: function () {
                    gtag('event', 'Upload_Status', {
                        'event_category': 'UploadVideo',
                        'event_label': 'Upload_Failed'
                    });
                    _self.makeError('Falha ao fazer o upload! Você pode baixar <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> para reparar seu vídeo.');
                },
                complete: function () {
                    if (_self.step === 2 && _self.showError) {
                        _self.step = 1;
                    }
                    if (!_self.showError) {
                        _self.uploadFile()
                    }
                }
            });
        },
        formatSizeRange: function (size) {
            if (size <= 50 * 1024 * 1024) {
                return '0~50M';
            } else if (size > 50 * 1024 * 1024 && size <= 100 * 1024 * 1024) {
                return '50~100M';
            } else if (size > 100 * 1024 * 1024 && size <= 200 * 1024 * 1024) {
                return '150~200M';
            } else if (size > 200 * 1024 * 1024 && size <= 500 * 1024 * 1024) {
                return '200~500M';
            } else if (size > 500 * 1024 * 1024 && size <= 1024 * 1024 * 1024) {
                return '500M~1G';
            } else {
                return '>1G';
            }
        },
        formatDurationRange: function (duration) {
            if (duration <= 10 * 60) {
                return '0~10mins';
            } else if (duration > 10 * 60 && duration <= 20 * 60) {
                return '10~20mins';
            } else if (duration > 20 * 60 && duration <= 30 * 60) {
                return '20~30mins';
            } else {
                return '>30mins';
            }
        },
        formatSpendTimeRange: function (spendTime) {
            if (spendTime <= 5) {
                return '0~5S';
            } else if (spendTime > 5 && spendTime <= 10) {
                return '5~10S';
            } else if (spendTime > 10 && spendTime <= 15) {
                return '10~15S';
            } else if (spendTime > 15 && spendTime <= 20) {
                return '15~20S';
            } else if (spendTime > 20 && spendTime <= 25) {
                return '20~25S';
            } else if (spendTime > 25 && spendTime <= 30) {
                return '25~30S';
            } else if (spendTime > 30 && spendTime <= 45) {
                return '30~45S';
            } else if (spendTime > 45 && spendTime <= 60) {
                return '45~60S';
            } else if (spendTime > 60 && spendTime <= 2 * 60) {
                return '1~2mins';
            } else if (spendTime > 2 * 60 && spendTime <= 3 * 60) {
                return '2~3mins';
            } else if (spendTime > 3 * 60 && spendTime <= 5 * 60) {
                return '3~5mins';
            } else if (spendTime > 5 * 60 && spendTime <= 10 * 60) {
                return '5~10mins';
            } else if (spendTime > 10 * 60 && spendTime <= 20 * 60) {
                return '10~20mins';
            } else if (spendTime > 20 * 60 && spendTime <= 30 * 60) {
                return '20~30mins';
            } else {
                return '>30mins';
            }
        },
        formatResolution: function (resolution) {
            if (resolution === '0x0') {
                return 'Missing';
            }
            return resolution;
        },
        checkFile: function () {
            let _self = this;
            let fileInput = _self.$refs.file,
                file = fileInput.files[0],
                pos = file.name.lastIndexOf('.'),
                fileExt = pos > -1 ? file.name.substring(pos + 1).toLowerCase() : '',
                filename = file.name.toLowerCase() === '.' + fileExt ? 'Repairit' + file.name : file.name,
                validExts = ['mp4', 'mov', '3gp'];
            _self.size = file.size;
            _self.sizeFormat = (file.size / 1024 / 1024).toFixed(1);
            fileInput.value = '';
            _self.file = file;
            _self.filename = md5(filename.substring(0, filename.lastIndexOf('.'))) + '.' + fileExt;
            _self.originalFilename = filename;  // md5
            _self.fileExt = fileExt;
            _self.srcOssPath = 'repairit/' + _self.getDate().replace(new RegExp('-', 'gm'), '') + '/' + _self.client + '/' + _self.filename;
            _self.percent = 0;

            let url = URL.createObjectURL(file);
            let audioElement = new Audio(url);
            audioElement.addEventListener("loadedmetadata", function (_event) {
                _self.duration = audioElement.duration;
            });
            gtag('event', 'Add_FileInfo', {
                'event_category': 'AddVideo',
                // Type_Size_Time
                'event_label': _self.fileExt + '_' + _self.formatSizeRange(_self.size) + '_' + _self.formatDurationRange(_self.duration)
            });
            gtag('event', 'Add_FileName', {
                'event_category': 'AddVideo',
                'event_label': _self.originalFilename
            });

            if (parseInt(_self.getCookie(_self.uploadNumKey)) >= 10) {
                _self.makeError('Somente dez vídeos podem ser reparados por dia, você pode reparar os outros amanhã, ou baixar o <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> sem limitação.');
                gtag('event', 'Add_Over10', {
                    'event_category': 'AddVideo'
                });
                return false;
            }

            if (validExts.indexOf(fileExt) < 0) {
                _self.makeError('Formato de vídeo não suportado! Por favor, carregue um vídeo em MP4, MOV, 3GP, ou baixe o <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> sem limitação.');
                gtag('event', 'Format_NoSupport', {
                    'event_category': 'AddVideo',
                    'event_label': _self.fileExt
                });
                return false;
            }

            if (file.size >= 200 * 1024 * 1024) {
                _self.makeError('Tamanho de vídeo não suportado! Por favor, carregue um vídeo de até 200M, ou baixe o <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> sem limitação.');
                gtag('event', 'Size_OverSize', {
                    'event_category': 'AddVideo',
                    'event_label': _self.sizeFormat + 'M'
                });
                return false;
            }

            if (file.size <= 100 * 1024) {
                _self.makeError('Tamanho de vídeo não suportado! Por favor, carregue um vídeo maior que 100KB, ou baixe o <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> sem limitação.');
                gtag('event', 'Size_BelowSize', {
                    'event_category': 'AddVideo',
                    'event_label': (file.size / 1024).toFixed(1) + 'KB'
                });
                return false;
            }
            return true
        },
        uploadFile: function () {
            let _self = this;
            if (_self.step !== 2) {
                return false;
            }
            _self.percent = 0;
            _self.step = 3;

            if (!_self.file) {
                return false;
            }

            _self.delAct('isAbort', _self.srcOssPath);
            _self.setAct('isUpload', _self.srcOssPath);
            let client = new window.OSS.Wrapper({
                accessKeyId: _self.accessKeyId,
                accessKeySecret: _self.accessKeySecret,
                stsToken: _self.stsToken,
                endpoint: _self.endpoint,
                bucket: _self.bucket
            });

            _self.uploadStartTime = Date.parse(new Date());
            client.multipartUpload(_self.srcOssPath, _self.file, {
                partSize: 1024 * 1024,
                progress: function*(percent, cpt) {
                    if (cpt.name !== _self.srcOssPath) {
                        client.abortMultipartUpload(cpt.name, cpt.uploadId);
                        return false;
                    }
                    _self.percent = parseFloat(percent * 100).toFixed(1);
                    if (_self.getAct('isAbort', cpt.name)) {
                        _self.reset();
                        _self.delAct('isUpload', cpt.name);
                        client.abortMultipartUpload(cpt.name, cpt.uploadId);
                    }
                }
            }).then(function () {
                _self.uploadEndTime = Date.parse(new Date());
                let uploadTime = (_self.uploadEndTime - _self.uploadStartTime) / 1000;
                gtag('event', 'Upload_Time', {
                    'event_category': 'UploadVideo',
                    // Type_Size_UploadTime
                    'event_label': _self.fileExt + '_' + _self.formatSizeRange(_self.size) + '_' + _self.formatSpendTimeRange(uploadTime)
                });
                gtag('event', 'Upload_Status', {
                    'event_category': 'UploadVideo',
                    'event_label': 'Upload_Success'
                });

                _self.repairStartTime = Date.parse(new Date());
                if (!_self.operateVideoInfo(0)) {
                    gtag('event', 'Repair_Status', {
                        'event_category': 'RepairVideo',
                        'event_label': 'Repair_Failed'
                    });
                    return false;
                }

                _self.delAct('isUpload', _self.srcOssPath);
                _self.delAct('isAbort', _self.srcOssPath);
                _self.setAct('isRepair', _self.srcOssPath);
                if (!_self.getRepairProgress()) {
                    return false;
                }
                return true;
            }).catch(function (e) {
                if (e.name === 'cancel') {
                    return true;
                }

                gtag('event', 'Add_FailedReason', {
                    'event_category': 'UploadVideo',
                    'event_label': e.name
                });

                gtag('event', 'Upload_Status', {
                    'event_category': 'UploadVideo',
                    'event_label': 'Upload_Failed'
                });
                _self.makeError('Falha ao fazer o upload! Por favor, clique em "Cancelar" para voltar para a página inicial e fazer o upload do vídeo novamente!');
                _self.delAct('isUpload', _self.srcOssPath);
                _self.delAct('isAbort', _self.srcOssPath);
                return false;
            });
            return true;
        },
        operateVideoInfo: function (status) {
            let _self = this;
            $.ajax({
                type: 'POST',
                url: _self.apiUrl + '/apis/vrs/v1/video_info',
                cache: false,
                timeout: 3000,
                dataType: "json",
                data: JSON.stringify({
                    "client": _self.client,
                    "app-key": _self.appKey,
                    "token": _self.token,
                    "src_oss_path": _self.srcOssPath,
                    "original_filename": _self.originalFilename,
                    "oper_stat": status,
                    "date_time": (new Date()).valueOf()
                }),
                success: function (response) {
                    if (parseInt(status) === 0 && parseInt(response.ret) !== 0) {
                        _self.makeError('Falha ao reparar! Você pode baixar o <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> e reparar seu vídeo.');
                    }
                },
                error: function () {
                    if (parseInt(status) === 0) {
                        _self.makeError('Falha ao reparar! Você pode baixar o <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> e reparar seu vídeo.');
                    }
                }
            });
            if (_self.showError) {
                return false;
            }
            return true;
        },
        getRepairProgress: function () {
            let _self = this;
            if (_self.step !== 3) {
                return false;
            }
            _self.percent = 0;
            _self.step = 4;
            _self.retry = 0;
            _self.noProgressRetry = 0;
            _self.getProgressTimes = 0;

            _self.repairInterval = window.setInterval(function () {
                $.ajax({
                    type: 'POST',
                    url: _self.apiUrl + '/apis/vrs/v1/get_repair_progress',
                    cache: false,
                    timeout: 3000,
                    dataType: "json",
                    data: JSON.stringify({
                        "client": _self.client,
                        "app-key": _self.appKey,
                        "token": _self.token,
                        "video_name": _self.filename,
                        "original_filename": _self.originalFilename
                    }),
                    success: function (response) {
                        _self.resolution = _self.formatResolution(response.resolution);
                        _self.repairDuration = response.duration;
                        _self.repairSize = response.size;
                        _self.repairSizeFormat = parseFloat(response.size / 1024 / 1024).toFixed(1);
                        _self.picture = response.picture.split(';')[0];
                        _self.shortVideo = response.short_video;
                        _self.fullVideo = response.full_video;
                        _self.rewriteDownloadResponseHeader();

                        if (parseInt(response.ret) !== 0) {
                            _self.retry = _self.retry + 1;
                            if (_self.retry <= _self.retryLimit) {
                                return true;
                            }
                            gtag('event', 'Repair_Status', {
                                'event_category': 'RepairVideo',
                                'event_label': 'Repair_Failed'
                            });
                            _self.delAct('isRepair', _self.srcOssPath);
                            _self.step = 6;
                            window.clearInterval(_self.repairInterval);
                            return false;
                        } else {
                            _self.retry = 0;
                            _self.getProgressTimes = _self.getProgressTimes + 1;
                        }

                        let percent = parseFloat(response.repair_progress);
                        if (percent === 0) {
                            _self.noProgressRetry = _self.noProgressRetry + 1;
                        } else {
                            _self.noProgressRetry = 0;
                        }

                        if (_self.noProgressRetry >= _self.noProgressRetryLimit) {
                            gtag('event', 'Repair_Status', {
                                'event_category': 'RepairVideo',
                                'event_label': 'Repair_Failed'
                            });
                            _self.delAct('isRepair', _self.srcOssPath);

                            _self.step = 6;
                            window.clearInterval(_self.repairInterval);
                            return false;
                        }

                        if (percent >= 100) {
                            if (_self.getProgressTimes === 1) {
                                percent = 10.0
                            } else {
                                percent = 100;
                            }
                        } else {
                            percent = percent.toFixed(1)
                        }
                        _self.percent = percent;
                        _self.desOssPath = response.des_oss_path;
                        if (_self.percent >= 100) {
                            _self.repairEndTime = Date.parse(new Date());
                            let repairTime = (_self.repairEndTime - _self.repairStartTime) / 1000;
                            gtag('event', 'Repair_Time', {
                                'event_category': 'RepairVideo',
                                // Type_Size_RepairTime
                                'event_label': _self.fileExt + '_' + _self.formatSizeRange(_self.size) + '_' + _self.formatSpendTimeRange(repairTime)
                            });
                            gtag('event', 'Repair_Status', {
                                'event_category': 'RepairVideo',
                                'event_label': 'Repair_Success'
                            });
                            gtag('event', 'Repaired_FileInfo', {
                                'event_category': 'RepairVideo',
                                // Type_Size_Time_ReType_ReSize_ReTime
                                'event_label': _self.fileExt + '_' + _self.formatSizeRange(_self.size) + '_' + _self.formatDurationRange(_self.duration) + '_' + _self.fileExt + '_' + _self.formatSizeRange(_self.repairSize) + '_' + _self.formatDurationRange(_self.repairDuration)
                            });
                            gtag('event', 'Repaired_Name', {
                                'event_category': 'RepairVideo',
                                'event_label': _self.originalFilename
                            });
                            _self.delAct('isRepair', _self.srcOssPath);
                            _self.setCookie(_self.uploadNumKey, parseInt(_self.getCookie(_self.uploadNumKey)) + 1, 2);
                            _self.step = 5;
                            _self.getPreviewTime();
                            window.clearInterval(_self.repairInterval);
                        }
                        return true;
                    },
                    error: function () {
                        _self.makeError('Falha ao reparar! Você pode baixar o <a href="javascript:download(\'HomePageError\')" class="text-secondary"><u>Repairit para Desktop</u></a> para reparar seu vídeo.');
                        window.clearInterval(_self.repairInterval);
                    }
                });
            }, 2000);
            return true;
        },
        saveVideo: function () {
            gtag('event', 'Click_SaveVideo', {
                'event_category': 'Download',
                'event_label': ''
            });
            return true
        },
        getBrowserInfo: function () {
            let agent = navigator.userAgent.toLowerCase();
            let arr = [];
            let system = agent.split(' ')[1].split(' ')[0].split('(')[1];
            arr.push(system);
            let REGSTR_EDGE = /edge\/[\d.]+/gi;
            let REGSTR_EDG = /edg\/[\d.]+/gi;
            let REGSTR_IE = /trident\/[\d.]+/gi;
            let OLD_IE = /msie\s[\d.]+/gi;
            let REGSTR_FF = /firefox\/[\d.]+/gi;
            let REGSTR_CHROME = /chrome\/[\d.]+/gi;
            let REGSTR_SAF = /version\/[\d.]+.*safari\/[\d.]+/gi;
            let REGSTR_OPERA = /opr\/[\d.]+/gi;
            // IE
            if (agent.indexOf('trident') > 0) {
                arr.push(agent.match(REGSTR_IE)[0].split('/')[0]);
                arr.push(agent.match(REGSTR_IE)[0].split('/')[1]);
                return arr;
            }
            // OLD_IE
            if (agent.indexOf('msie') > 0) {
                arr.push(agent.match(OLD_IE)[0].split(' ')[0]);
                arr.push(agent.match(OLD_IE)[0].split(' ')[1]);
                return arr;
            }
            // Edge
            if (agent.indexOf('edge') > 0) {
                arr.push(agent.match(REGSTR_EDGE)[0].split('/')[0]);
                arr.push(agent.match(REGSTR_EDGE)[0].split('/')[1]);
                return arr;
            }
            // Edg
            if (agent.indexOf('edg') > 0) {
                arr.push(agent.match(REGSTR_EDG)[0].split('/')[0]);
                arr.push(agent.match(REGSTR_EDG)[0].split('/')[1]);
                return arr;
            }
            // firefox
            if (agent.indexOf('firefox') > 0) {
                arr.push(agent.match(REGSTR_FF)[0].split('/')[0]);
                arr.push(agent.match(REGSTR_FF)[0].split('/')[1]);
                return arr;
            }
            // Opera
            if (agent.indexOf('opr') > 0) {
                arr.push(agent.match(REGSTR_OPERA)[0].split('/')[0]);
                arr.push(agent.match(REGSTR_OPERA)[0].split('/')[1]);
                return arr;
            }
            // Safari
            if (agent.indexOf('safari') > 0 && agent.indexOf('chrome') < 0) {
                let match = agent.match(REGSTR_SAF)[0].split(' ');
                arr.push(match[match.length - 1].split('/')[0]);
                arr.push(match[0].split('/')[1]);
                return arr;
            }
            // Chrome
            if (agent.indexOf('chrome') > 0) {
                arr.push(agent.match(REGSTR_CHROME)[0].split('/')[0]);
                arr.push(agent.match(REGSTR_CHROME)[0].split('/')[1]);
                return arr;
            } else {
                return arr;
            }
        },
        getPlatformInfo: function () {
            let platform = 'Unknown';
            let userAgent = navigator.userAgent.toLowerCase();
            if (userAgent.indexOf('win') > -1) {
                platform = 'Win';
            } else if (userAgent.indexOf('iphone') > -1 || userAgent.indexOf('ipad') > -1 || userAgent.indexOf('ipod') > -1) {
                platform = 'iOS';
            } else if (userAgent.indexOf('mac') > -1) {
                platform = 'Mac';
            } else if (userAgent.indexOf('x11') > -1 || userAgent.indexOf('unix') > -1 || userAgent.indexOf('sunname') > -1 || userAgent.indexOf('bsd') > -1) {
                platform = 'Unix';
            } else if (userAgent.indexOf('linux') > -1) {
                if (userAgent.indexOf('android') > -1) {
                    platform = 'Android';
                } else {
                    platform = 'Linux';
                }
            }
            return platform;
        },
        download: function (loadPage) {
            if (!loadPage) {
                return;
            }
            let label = '', downloadUrl = '', platform = this.getPlatformInfo();
            label = platform + '_' + loadPage;
            if (platform === 'Mac') {
                downloadUrl = 'https://download-pt.wondershare.com/repairit_full6079.zip';
            } else if (platform === 'Win') {
                downloadUrl = 'https://download-pt.wondershare.com/repairit_full6078.exe';
            } else {
                downloadUrl = 'https://recoverit.wondershare.com.br/mobile-download-guidance.html?product=videorepair';
            }
            gtag('event', 'Click_DownloadSoftware', {
                'event_category': 'Download',
                'event_label': label
            });
            window.open(downloadUrl, "_blank");
        },
        getPreviewTime: function () {
            let _self = this, loadStartTime = Date.now(), loadEndTime;
            _self.$refs.video.addEventListener('loadstart', function () {
                loadEndTime = Date.now();
                gtag('event', 'Preview_Time', {
                    'event_category': 'PreviewVideo',
                    // ReType_ReSize_LoadTime
                    'event_label': _self.fileExt + '_' + _self.formatSizeRange(_self.repairSize) + '_' + _self.formatSpendTimeRange((loadEndTime - loadStartTime) / 1000)
                });
            });
            _self.$refs.video.src = _self.shortVideo;
        },
        checkSize: function (size) {
            // KB
            size = parseInt(size);
            if (size === 0) {
                return 'Missing';
            }

            if (size < 1024 * 1024) {
                return parseFloat(size / 1024).toFixed(1) + 'KB';
            } else if (size >= 1024 * 1024 && size < 1024 * 1024 * 1024) {
                return parseFloat(size / 1024 / 1024).toFixed(1) + 'M';
            } else if (size >= 1024 * 1024 * 1024) {
                return parseFloat(size / 1024 / 1024 / 1024).toFixed(1) + 'G';
            }
        },
        secs2time: function (time) {
            time = parseInt(time);
            if (time === 0) {
                return 'Missing';
            }
            let h = Math.floor(time / 3600);
            let m = Math.floor((time % 3600) / 60);
            let s = time - 3600 * h - 60 * m;
            return this.prefixInteger(h, 2) + ':' + this.prefixInteger(m, 2) + ':' + this.prefixInteger(s, 2);
        },
        prefixInteger: function (num, n) {
            return (Array(n).join(0) + num).slice(-n);
        },
        rewriteDownloadResponseHeader(){
            let _self = this;
            let client = new window.OSS.Wrapper({
                accessKeyId: _self.accessKeyId,
                accessKeySecret: _self.accessKeySecret,
                stsToken: _self.stsToken,
                endpoint: _self.endpoint,
                bucket: _self.bucket
            });
            let url_reg = /http:\/\/.*\/(.*)\?/gi;
            let match = url_reg.exec(_self.fullVideo);
            if (!match) {
                return false;
            }
            let repairit_ok_key = decodeURIComponent(match[1].trim());
            _self.fullVideo = client.signatureUrl(repairit_ok_key, {
                response: {
                    'content-disposition': 'attachment; filename="' + encodeURIComponent(_self.originalFilename) + '"'
                }
            });
        }
    },
    mounted() {
        let _self = this;
        $(document).keydown(function (event) {
            if (event.keyCode === 116 && (_self.getAct('isUpload', _self.srcOssPath) || _self.getAct('isRepair', _self.srcOssPath) || _self.step === 5 || _self.step === 6)) {
                if (confirm("Quer recarregar esta página?\u000dAs alterações podem não ser salvas se a página for recarregada."))
                    return true;
                else
                    return false;
            }
        });
        let browser_string = '', browser = '', version = '';
        let browserInfo = _self.getBrowserInfo();
        if (browserInfo[1] && browserInfo[2]) {
            browser_string = browserInfo[1] + ' ' + browserInfo[2];
            browser = browserInfo[1];
            version = browserInfo[2];
        } else {
            browser = 'Unknown';
            browser = '0';
        }
        switch (browser_string) {
            case 'msie 6.0':
                browser = 'Internet Explorer';
                version = '6.0';
                break;
            case 'msie 7.0':
                browser = 'Internet Explorer';
                version = '7.0';
                browser = 'Internet Explorer 7';
                break;
            case 'trident 4.0':
                browser = 'Internet Explorer';
                version = '8.0';
                break;
            case 'trident 5.0':
                browser = 'Internet Explorer';
                version = '9.0';
                break;
            case 'trident 6.0':
                browser = 'Internet Explorer';
                version = '10.0';
                break;
            case 'trident 7.0':
                browser = 'Internet Explorer';
                version = '11.0';
                break;
        }
        gtag('event', 'Load_Website', {
            'event_category': 'OpenWebsite',
            'event_label': browser + "-" + version
        });
        gtag('event', 'Load_system', {
            'event_category': 'OpenWebsite',
            'event_label': _self.getPlatformInfo()
        });

        this.initClient();

        this.uploadNumKey = 'my_upload_num_' + this.getDate().replace(new RegExp('-', 'gm'), '');
        if (!this.getCookie(this.uploadNumKey)) {
            this.setCookie(this.uploadNumKey, 0, 2);
        }
    }
});

function download(loadPage) {
    vm.download(loadPage)
}