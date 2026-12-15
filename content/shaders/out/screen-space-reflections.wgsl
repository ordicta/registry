struct Uniforms_std140_0
{
    @align(16) resolution_0 : vec2<f32>,
    @align(8) time_0 : f32,
    @align(4) flipY_0 : f32,
};

@binding(0) @group(0) var<uniform> u_0 : Uniforms_std140_0;
fn camRay_0( uv_0 : vec2<f32>,  fov_0 : f32) -> vec3<f32>
{
    return normalize(vec3<f32>(uv_0, fov_0));
}

fn lookDir_0( ro_0 : vec3<f32>,  ta_0 : vec3<f32>,  c_0 : vec3<f32>) -> vec3<f32>
{
    var f_0 : vec3<f32> = normalize(ta_0 - ro_0);
    var r_0 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), f_0));
    return normalize(r_0 * vec3<f32>(c_0.x) + cross(f_0, r_0) * vec3<f32>(c_0.y) + f_0 * vec3<f32>(c_0.z));
}

fn sphHit_0( ro_1 : vec3<f32>,  rd_0 : vec3<f32>,  c_1 : vec3<f32>,  r_1 : f32) -> f32
{
    var oc_0 : vec3<f32> = ro_1 - c_1;
    var b_0 : f32 = dot(oc_0, rd_0);
    var h_0 : f32 = b_0 * b_0 - dot(oc_0, oc_0) + r_1 * r_1;
    if((h_0 < 0.0f))
    {
        return -1.0f;
    }
    return - b_0 - sqrt(h_0);
}

struct Hit_0
{
     t_0 : f32,
     p_0 : vec3<f32>,
     n_0 : vec3<f32>,
     id_0 : f32,
};

fn studioHit_0( ro_2 : vec3<f32>,  rd_1 : vec3<f32>,  t_1 : f32) -> Hit_0
{
    var h_1 : Hit_0;
    h_1.t_0 = 1.0e+09f;
    h_1.id_0 = -1.0f;
    h_1.p_0 = vec3<f32>(0.0f, 0.0f, 0.0f);
    const _S1 : vec3<f32> = vec3<f32>(0.0f, 1.0f, 0.0f);
    h_1.n_0 = _S1;
    var _S2 : f32 = rd_1.y;
    var _S3 : bool;
    if((_S2 < -9.9999997473787516e-05f))
    {
        var tp_0 : f32 = - ro_2.y / _S2;
        if((tp_0 > 0.0f))
        {
            _S3 = (tp_0 < (h_1.t_0));
        }
        else
        {
            _S3 = false;
        }
        if(_S3)
        {
            h_1.t_0 = tp_0;
            h_1.id_0 = 0.0f;
            h_1.n_0 = _S1;
        }
    }
    const c1_0 : vec3<f32> = vec3<f32>(-1.1000000238418579f, 0.69999998807907104f, 0.20000000298023224f);
    var s1_0 : f32 = sphHit_0(ro_2, rd_1, c1_0, 0.69999998807907104f);
    if((s1_0 > 0.0f))
    {
        _S3 = (s1_0 < (h_1.t_0));
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s1_0;
        h_1.id_0 = 1.0f;
        var _S4 : vec3<f32> = ro_2 + rd_1 * vec3<f32>(s1_0);
        h_1.p_0 = _S4;
        h_1.n_0 = (_S4 - c1_0) / vec3<f32>(0.69999998807907104f);
    }
    var c2_0 : vec3<f32> = vec3<f32>(0.60000002384185791f + 0.30000001192092896f * sin(t_1 * 0.60000002384185791f), 0.55000001192092896f, -0.80000001192092896f);
    var s2_0 : f32 = sphHit_0(ro_2, rd_1, c2_0, 0.55000001192092896f);
    if((s2_0 > 0.0f))
    {
        _S3 = (s2_0 < (h_1.t_0));
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s2_0;
        h_1.id_0 = 2.0f;
        var _S5 : vec3<f32> = ro_2 + rd_1 * vec3<f32>(s2_0);
        h_1.p_0 = _S5;
        h_1.n_0 = (_S5 - c2_0) / vec3<f32>(0.55000001192092896f);
    }
    const c3_0 : vec3<f32> = vec3<f32>(1.5f, 0.40000000596046448f, 0.80000001192092896f);
    var s3_0 : f32 = sphHit_0(ro_2, rd_1, c3_0, 0.40000000596046448f);
    if((s3_0 > 0.0f))
    {
        _S3 = (s3_0 < (h_1.t_0));
    }
    else
    {
        _S3 = false;
    }
    if(_S3)
    {
        h_1.t_0 = s3_0;
        h_1.id_0 = 3.0f;
        var _S6 : vec3<f32> = ro_2 + rd_1 * vec3<f32>(s3_0);
        h_1.p_0 = _S6;
        h_1.n_0 = (_S6 - c3_0) / vec3<f32>(0.40000000596046448f);
    }
    if((h_1.id_0) == 0.0f)
    {
        h_1.p_0 = ro_2 + rd_1 * vec3<f32>(h_1.t_0);
    }
    return h_1;
}

fn studioSky_0( rd_2 : vec3<f32>) -> vec3<f32>
{
    var _S7 : f32 = rd_2.y;
    var _S8 : vec3<f32> = mix(vec3<f32>(0.55000001192092896f, 0.62000000476837158f, 0.72000002861022949f), vec3<f32>(0.15999999642372131f, 0.25999999046325684f, 0.47999998927116394f), vec3<f32>(saturate(_S7 * 1.3999999761581421f)));
    var c_2 : vec3<f32>;
    if((_S7 < 0.0f))
    {
        c_2 = vec3<f32>(0.30000001192092896f, 0.28999999165534973f, 0.2800000011920929f);
    }
    else
    {
        c_2 = _S8;
    }
    return c_2;
}

fn sphShadow_0( p_1 : vec3<f32>,  l_0 : vec3<f32>,  t_2 : f32) -> f32
{
    var o_0 : vec3<f32> = p_1 + l_0 * vec3<f32>(0.0099999997764825821f);
    var sh_0 : f32;
    if(((sphHit_0(o_0, l_0, vec3<f32>(-1.1000000238418579f, 0.69999998807907104f, 0.20000000298023224f), 0.69999998807907104f)) > 0.0f))
    {
        sh_0 = 0.0f;
    }
    else
    {
        sh_0 = 1.0f;
    }
    if(((sphHit_0(o_0, l_0, vec3<f32>(0.60000002384185791f + 0.30000001192092896f * sin(t_2 * 0.60000002384185791f), 0.55000001192092896f, -0.80000001192092896f), 0.55000001192092896f)) > 0.0f))
    {
        sh_0 = 0.0f;
    }
    if(((sphHit_0(o_0, l_0, vec3<f32>(1.5f, 0.40000000596046448f, 0.80000001192092896f), 0.40000000596046448f)) > 0.0f))
    {
        sh_0 = 0.0f;
    }
    return sh_0;
}

fn modf1_0( x_0 : f32,  y_0 : f32) -> f32
{
    return x_0 - y_0 * floor(x_0 / y_0);
}

fn floorCheck_0( p_2 : vec3<f32>) -> vec3<f32>
{
    return mix(vec3<f32>(0.62000000476837158f, 0.60000002384185791f, 0.56000000238418579f), vec3<f32>(0.30000001192092896f, 0.30000001192092896f, 0.31999999284744263f), vec3<f32>(modf1_0(floor(p_2.x) + floor(p_2.z), 2.0f)));
}

fn studioAlbedo_0( p_3 : vec3<f32>,  id_1 : f32) -> vec3<f32>
{
    if((id_1 < 0.5f))
    {
        return floorCheck_0(p_3);
    }
    if((id_1 < 1.5f))
    {
        return vec3<f32>(0.85000002384185791f, 0.2199999988079071f, 0.15999999642372131f);
    }
    if((id_1 < 2.5f))
    {
        return vec3<f32>(0.92000001668930054f, 0.75f, 0.2199999988079071f);
    }
    return vec3<f32>(0.18000000715255737f, 0.55000001192092896f, 0.77999997138977051f);
}

fn studioColour_0( ro_3 : vec3<f32>,  rd_3 : vec3<f32>,  t_3 : f32,  depth_0 : ptr<function, f32>) -> vec3<f32>
{
    var h_2 : Hit_0 = studioHit_0(ro_3, rd_3, t_3);
    (*depth_0) = h_2.t_0;
    if(((h_2.id_0) < 0.0f))
    {
        (*depth_0) = 1.0e+09f;
        return studioSky_0(rd_3) * vec3<f32>(1.2000000476837158f);
    }
    var l_1 : vec3<f32> = normalize(vec3<f32>(0.5f, 0.85000002384185791f, 0.34999999403953552f));
    var _S9 : vec3<f32> = h_2.p_0 + h_2.n_0 * vec3<f32>(0.0020000000949949026f);
    var sh_1 : f32 = sphShadow_0(_S9, l_1, t_3);
    var col_0 : vec3<f32> = studioAlbedo_0(h_2.p_0, h_2.id_0) * vec3<f32>((0.18000000715255737f + 0.81999999284744263f * saturate(dot(h_2.n_0, l_1)) * sh_1)) + vec3<f32>((pow(saturate(dot(h_2.n_0, normalize(l_1 - rd_3))), 48.0f) * sh_1 * 0.5f));
    var col_1 : vec3<f32>;
    if(((h_2.id_0) > 2.5f))
    {
        var rr_0 : vec3<f32> = reflect(rd_3, h_2.n_0);
        var h2_0 : Hit_0 = studioHit_0(_S9, rr_0, t_3);
        if(((h2_0.id_0) < 0.0f))
        {
            col_1 = studioSky_0(rr_0);
        }
        else
        {
            col_1 = studioAlbedo_0(h2_0.p_0, h2_0.id_0) * vec3<f32>((0.20000000298023224f + 0.80000001192092896f * saturate(dot(h2_0.n_0, l_1))));
        }
        col_1 = mix(col_0, col_1, vec3<f32>(0.55000001192092896f));
    }
    else
    {
        col_1 = col_0;
    }
    return col_1;
}

fn hash21_0( p_4 : vec2<f32>) -> f32
{
    var _S10 : f32 = p_4.x;
    var q_0 : vec3<f32> = fract(vec3<f32>(_S10, p_4.y, _S10) * vec3<f32>(0.1031000018119812f));
    var q_1 : vec3<f32> = q_0 + vec3<f32>(dot(q_0, q_0.yzx + vec3<f32>(33.330001831054688f)));
    return fract((q_1.x + q_1.y) * q_1.z);
}

fn vnoise_0( p_5 : vec2<f32>) -> f32
{
    var i_0 : vec2<f32> = floor(p_5);
    var f_1 : vec2<f32> = fract(p_5);
    var u_1 : vec2<f32> = f_1 * f_1 * (vec2<f32>(3.0f) - vec2<f32>(2.0f) * f_1);
    var _S11 : f32 = u_1.x;
    return mix(mix(hash21_0(i_0), hash21_0(i_0 + vec2<f32>(1.0f, 0.0f)), _S11), mix(hash21_0(i_0 + vec2<f32>(0.0f, 1.0f)), hash21_0(i_0 + vec2<f32>(1.0f, 1.0f)), _S11), u_1.y);
}

fn rot_0( p_6 : vec2<f32>,  a_0 : f32) -> vec2<f32>
{
    var c_3 : f32 = cos(a_0);
    var s_0 : f32 = sin(a_0);
    var _S12 : f32 = p_6.x;
    var _S13 : f32 = p_6.y;
    return vec2<f32>(c_3 * _S12 - s_0 * _S13, s_0 * _S12 + c_3 * _S13);
}

fn fbm_0( p_7 : vec2<f32>) -> f32
{
    var _S14 : vec2<f32> = p_7;
    var i_1 : i32 = i32(0);
    var a_1 : f32 = 0.5f;
    var s_1 : f32 = 0.0f;
    loop
    {
        if((i_1 < i32(5)))
        {
        }
        else
        {
            break;
        }
        var s_2 : f32 = s_1 + a_1 * vnoise_0(_S14);
        var _S15 : vec2<f32> = rot_0(_S14, 0.5f) * vec2<f32>(2.0199999809265137f) + vec2<f32>(17.0f);
        var a_2 : f32 = a_1 * 0.5f;
        var _S16 : i32 = i_1 + i32(1);
        _S14 = _S15;
        i_1 = _S16;
        a_1 = a_2;
        s_1 = s_2;
    }
    return s_1;
}

fn ssrProject_0( p_8 : vec3<f32>,  ro_4 : vec3<f32>,  res_0 : vec2<f32>,  depth_1 : ptr<function, f32>) -> vec3<f32>
{
    var fw_0 : vec3<f32> = normalize(vec3<f32>(0.10000000149011612f, 0.5f, 0.0f) - ro_4);
    var rt_0 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), fw_0));
    var rel_0 : vec3<f32> = p_8 - ro_4;
    var _S17 : f32 = dot(rel_0, rt_0);
    var _S18 : f32 = dot(rel_0, cross(fw_0, rt_0));
    var _S19 : f32 = dot(rel_0, fw_0);
    (*depth_1) = _S19;
    return vec3<f32>((vec2<f32>(_S17, _S18) / vec2<f32>(_S19) * vec2<f32>(1.7999999523162842f) * vec2<f32>(res_0.y) + res_0) * vec2<f32>(0.5f), _S19);
}

fn viewDepth_0( frag_0 : vec2<f32>,  res_1 : vec2<f32>,  ro_5 : vec3<f32>,  t_4 : f32) -> f32
{
    const _S20 : vec3<f32> = vec3<f32>(0.10000000149011612f, 0.5f, 0.0f);
    var rd_4 : vec3<f32> = lookDir_0(ro_5, _S20, camRay_0((vec2<f32>(2.0f) * frag_0 - res_1) / vec2<f32>(res_1.y), 1.7999999523162842f));
    var d_0 : f32;
    var _S21 : vec3<f32> = studioColour_0(ro_5, rd_4, t_4, &(d_0));
    var fw_1 : vec3<f32> = normalize(_S20 - ro_5);
    var _S22 : f32;
    if((d_0 > 1.0e+08f))
    {
        _S22 = 1.0e+09f;
    }
    else
    {
        _S22 = d_0 * dot(rd_4, fw_1);
    }
    return _S22;
}

fn lookAt_0( ro_6 : vec3<f32>,  ta_1 : vec3<f32>) -> mat3x3<f32>
{
    var f_2 : vec3<f32> = normalize(ta_1 - ro_6);
    var r_2 : vec3<f32> = normalize(cross(vec3<f32>(0.0f, 1.0f, 0.0f), f_2));
    return mat3x3<f32>(r_2, cross(f_2, r_2), f_2);
}

fn studioPixel_0( frag_1 : vec2<f32>,  res_2 : vec2<f32>,  t_5 : f32,  depth_2 : ptr<function, f32>) -> vec3<f32>
{
    const ro_7 : vec3<f32> = vec3<f32>(0.0f, 2.0f, 5.1999998092651367f);
    var _S23 : vec3<f32> = studioColour_0(ro_7, (((camRay_0((vec2<f32>(2.0f) * frag_1 - res_2) / vec2<f32>(res_2.y), 1.7999999523162842f)) * (lookAt_0(ro_7, vec3<f32>(0.10000000149011612f, 0.5f, 0.0f))))), t_5, &((*depth_2)));
    return _S23;
}

fn tonemap_0( c_4 : vec3<f32>) -> vec3<f32>
{
    var _S24 : vec3<f32> = max(c_4, vec3<f32>(0.0f));
    return _S24 / (vec3<f32>(1.0f) + _S24);
}

fn gammaOut_0( c_5 : vec3<f32>) -> vec3<f32>
{
    return pow(saturate(c_5), vec3<f32>(0.4544999897480011f, 0.4544999897480011f, 0.4544999897480011f));
}

fn shade_0( fragCoord_0 : vec2<f32>,  res_3 : vec2<f32>,  time_1 : f32) -> vec4<f32>
{
    var hitT_0 : f32;
    var _S25 : vec2<f32> = vec2<f32>(2.0f);
    const ro_8 : vec3<f32> = vec3<f32>(0.0f, 2.0f, 5.1999998092651367f);
    var rd_5 : vec3<f32> = lookDir_0(ro_8, vec3<f32>(0.10000000149011612f, 0.5f, 0.0f), camRay_0((_S25 * fragCoord_0 - res_3) / vec2<f32>(res_3.y), 1.7999999523162842f));
    var d_1 : f32;
    var col_2 : vec3<f32> = studioColour_0(ro_8, rd_5, time_1, &(d_1));
    var h_3 : Hit_0 = studioHit_0(ro_8, rd_5, time_1);
    var _S26 : bool;
    if(((h_3.id_0) >= -0.5f))
    {
        _S26 = ((h_3.id_0) < 0.5f);
    }
    else
    {
        _S26 = false;
    }
    var col_3 : vec3<f32>;
    if(_S26)
    {
        const n_1 : vec3<f32> = vec3<f32>(0.0f, 1.0f, 0.0f);
        var rough_0 : f32 = (fbm_0(h_3.p_0.xz * _S25) - 0.5f) * 0.059999998658895493f;
        var rr_1 : vec3<f32> = normalize(reflect(rd_5, n_1) + vec3<f32>(rough_0, 0.0f, rough_0 * 0.69999998807907104f));
        var prev_0 : f32 = 0.0f;
        var i_2 : i32 = i32(0);
        var t_6 : f32 = 0.079999998211860657f;
        var step0_0 : f32 = 0.079999998211860657f;
        loop
        {
            if((i_2 < i32(60)))
            {
            }
            else
            {
                hitT_0 = -1.0f;
                break;
            }
            var sd_0 : f32;
            var sp_0 : vec3<f32> = ssrProject_0(h_3.p_0 + rr_1 * vec3<f32>(t_6), ro_8, res_3, &(sd_0));
            var sceneD_0 : f32 = viewDepth_0(sp_0.xy, res_3, ro_8, time_1);
            if((sd_0 > sceneD_0))
            {
                _S26 = (sceneD_0 > 0.0f);
            }
            else
            {
                _S26 = false;
            }
            var _S27 : bool;
            if(_S26)
            {
                _S27 = ((sd_0 - sceneD_0) < 0.60000002384185791f);
            }
            else
            {
                _S27 = false;
            }
            if(_S27)
            {
                hitT_0 = t_6;
                break;
            }
            var t_7 : f32 = t_6 + step0_0;
            var step0_1 : f32 = step0_0 * 1.059999942779541f;
            var _S28 : i32 = i_2 + i32(1);
            prev_0 = t_6;
            t_6 = t_7;
            i_2 = _S28;
            step0_0 = step0_1;
        }
        if((hitT_0 > 0.0f))
        {
            var a_3 : f32 = prev_0;
            var b_1 : f32 = hitT_0;
            i_2 = i32(0);
            loop
            {
                if((i_2 < i32(6)))
                {
                }
                else
                {
                    break;
                }
                var mid_0 : f32 = 0.5f * (a_3 + b_1);
                var sd_1 : f32;
                var sp_1 : vec3<f32> = ssrProject_0(h_3.p_0 + rr_1 * vec3<f32>(mid_0), ro_8, res_3, &(sd_1));
                if((sd_1 > (viewDepth_0(sp_1.xy, res_3, ro_8, time_1))))
                {
                    b_1 = mid_0;
                }
                else
                {
                    a_3 = mid_0;
                }
                i_2 = i_2 + i32(1);
            }
            var sd_2 : f32;
            var _S29 : vec2<f32> = ssrProject_0(h_3.p_0 + rr_1 * vec3<f32>(b_1), ro_8, res_3, &(sd_2)).xy;
            var suv_0 : vec2<f32> = _S29 / res_3;
            var _S30 : f32 = suv_0.x;
            var _S31 : f32 = suv_0.y;
            var dd_0 : f32;
            col_3 = mix(col_2, studioPixel_0(_S29, res_3, time_1, &(dd_0)) * vec3<f32>(0.89999997615814209f), vec3<f32>((0.85000002384185791f * (smoothstep(0.0f, 0.079999998211860657f, _S30) * smoothstep(0.0f, 0.079999998211860657f, 1.0f - _S30) * smoothstep(0.0f, 0.079999998211860657f, _S31) * smoothstep(0.0f, 0.079999998211860657f, 1.0f - _S31)) * (0.55000001192092896f + 0.44999998807907104f * (0.25f + 0.75f * pow(1.0f - saturate(dot(- rd_5, n_1)), 3.0f))))));
        }
        else
        {
            col_3 = col_2;
        }
    }
    else
    {
        col_3 = col_2;
    }
    return vec4<f32>(gammaOut_0(tonemap_0(col_3 * vec3<f32>(1.2000000476837158f))), 1.0f);
}

struct pixelOutput_0
{
    @location(0) output_0 : vec4<f32>,
};

@fragment
fn fragMain(@builtin(position) pos_0 : vec4<f32>) -> pixelOutput_0
{
    var _S32 : f32 = pos_0.x;
    var _S33 : f32;
    if(((u_0.flipY_0) > 0.5f))
    {
        _S33 = u_0.resolution_0.y - pos_0.y;
    }
    else
    {
        _S33 = pos_0.y;
    }
    var _S34 : pixelOutput_0 = pixelOutput_0( shade_0(vec2<f32>(_S32, _S33), u_0.resolution_0, u_0.time_0) );
    return _S34;
}

